export type RecorderErrorCode =
  | 'unsupported' // no mic API or MediaRecorder (old browser / insecure page)
  | 'denied' // user or browser blocked the microphone
  | 'no-device' // no microphone found
  | 'busy' // mic in use by another app
  | 'failed';

export class RecorderError extends Error {
  constructor(public code: RecorderErrorCode, message?: string) {
    super(message ?? code);
  }
}

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4', // Safari / iOS
  'audio/ogg;codecs=opus',
];

const VIDEO_MIME_CANDIDATES = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4', // Safari / iOS
];

export function pickMimeType(video = false): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
  const list = video ? VIDEO_MIME_CANDIDATES : MIME_CANDIDATES;
  return list.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
}

export function isRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export interface VoiceSession {
  /** The live stream (for the self-view preview when the camera is on). */
  stream: MediaStream;
  /** True when this session really records video. */
  hasVideo: boolean;
  /** True when video was asked for but the camera was not available, so we fell back to audio. */
  videoUnavailable: boolean;
  /** Starts capturing. Resolves once the recorder is running. */
  start: () => void;
  /** Stops and returns the audio. Safe to call twice. */
  stop: () => Promise<{ blob: Blob; mime: string }>;
  /** Releases the microphone without keeping anything. */
  discard: () => void;
  /** 0..1 live input level, for the on-screen meter. */
  getLevel: () => number;
  /** Highest level seen so far: tells the UI whether the mic is picking up anything. */
  getPeak: () => number;
  /** Called if the mic disappears mid-take (unplugged, OS revoked, call came in). */
  onTrackEnded: (cb: () => void) => void;
}

/**
 * Opens the microphone (this is where the permission prompt appears, so call it
 * from a tap handler BEFORE any countdown starts).
 */
export async function openMicrophone(opts: { video?: boolean } = {}): Promise<VoiceSession> {
  if (!isRecordingSupported()) throw new RecorderError('unsupported');

  const audioConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
  let stream: MediaStream;
  let videoUnavailable = false;
  try {
    if (opts.video) {
      try {
        // Small frames keep a one-minute take around 6-8 MB
        stream = await navigator.mediaDevices.getUserMedia({
          audio: audioConstraints,
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } },
        });
      } catch {
        // No camera, or camera refused: still record the voice
        videoUnavailable = true;
        stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
      }
    } else {
      stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
    }
  } catch (e) {
    const name = (e as { name?: string })?.name ?? '';
    if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError')
      throw new RecorderError('denied');
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError')
      throw new RecorderError('no-device');
    if (name === 'NotReadableError' || name === 'AbortError' || name === 'TrackStartError')
      throw new RecorderError('busy');
    throw new RecorderError('failed', String(e));
  }

  const hasVideo = stream.getVideoTracks().length > 0;
  const mime = pickMimeType(hasVideo);
  let recorder: MediaRecorder;
  try {
    const options: MediaRecorderOptions = hasVideo
      ? { videoBitsPerSecond: 800_000, audioBitsPerSecond: 64_000 }
      : { audioBitsPerSecond: 64_000 };
    if (mime) options.mimeType = mime;
    recorder = new MediaRecorder(stream, options);
  } catch (e) {
    stream.getTracks().forEach((t) => t.stop());
    throw new RecorderError('failed', String(e));
  }

  // Level meter (best effort: recording works even if Web Audio is missing)
  let ctx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  const buf = new Uint8Array(1024);
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      ctx = new Ctor();
      void ctx.resume?.();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
    }
  } catch {
    ctx = null;
    analyser = null;
  }

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  let peak = 0;
  const level = () => {
    if (!analyser) return 0;
    analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / buf.length);
    if (rms > peak) peak = rms;
    return Math.min(1, rms * 4);
  };

  const release = () => {
    stream.getTracks().forEach((t) => t.stop());
    void ctx?.close().catch(() => {});
    ctx = null;
  };

  let stopping: Promise<{ blob: Blob; mime: string }> | null = null;

  return {
    stream,
    hasVideo,
    videoUnavailable,
    start: () => recorder.start(250),
    stop: () => {
      if (stopping) return stopping;
      stopping = new Promise((resolve) => {
        const finish = () => {
          const type = recorder.mimeType || mime || (hasVideo ? 'video/webm' : 'audio/webm');
          release();
          resolve({ blob: new Blob(chunks, { type }), mime: type });
        };
        if (recorder.state === 'inactive') return finish();
        recorder.onstop = finish;
        try {
          recorder.stop();
        } catch {
          finish();
        }
      });
      return stopping;
    },
    discard: () => {
      try {
        if (recorder.state !== 'inactive') {
          recorder.onstop = null;
          recorder.stop();
        }
      } catch {
        // Ignore
      }
      release();
    },
    getLevel: level,
    getPeak: () => peak,
    onTrackEnded: (cb) => stream.getAudioTracks().forEach((t) => t.addEventListener('ended', cb)),
  };
}
