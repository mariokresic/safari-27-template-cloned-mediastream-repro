import { createSignal, onCleanup } from "solid-js";
import { render } from "solid-js/web";

import "./styles.css";

const configureVideo = (video) => {
  video.width = 320;
  video.height = 240;
  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;
  return video;
};

const videoState = (video) => ({
  currentTime: video.currentTime,
  paused: video.paused,
  readyState: video.readyState,
  videoHeight: video.videoHeight,
  videoWidth: video.videoWidth,
});

const App = () => {
  const controlVideo = configureVideo(document.createElement("video"));
  const [started, setStarted] = createSignal(false);
  const [status, setStatus] = createSignal("Press “Start camera”.");

  let solidVideo;
  let canvas;
  let intervalId;
  let stream;

  const updateOutput = () => {
    const context = canvas.getContext("2d");

    if (solidVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      context.drawImage(solidVideo, 0, 0, canvas.width, canvas.height);
    }

    const track = stream?.getVideoTracks()[0];
    setStatus(
      JSON.stringify(
        {
          controlVideo: videoState(controlVideo),
          solidJsxVideo: videoState(solidVideo),
          track: track && {
            enabled: track.enabled,
            muted: track.muted,
            readyState: track.readyState,
            settings: track.getSettings(),
          },
          userAgent: navigator.userAgent,
        },
        null,
        2,
      ),
    );
  };

  const startCamera = async () => {
    setStarted(true);

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: true,
      });

      controlVideo.srcObject = stream;
      solidVideo.srcObject = stream;

      await Promise.all([controlVideo.play(), solidVideo.play()]);
      intervalId = window.setInterval(updateOutput, 100);
    } catch (error) {
      setStarted(false);
      setStatus(String(error?.stack ?? error));
    }
  };

  onCleanup(() => {
    window.clearInterval(intervalId);
    stream?.getTracks().forEach((track) => track.stop());
  });

  return (
    <main>
      <h1>Solid JSX MediaStream painting test</h1>
      <p>
        Both videos receive the same live MediaStream. On affected Safari 27 builds, the imperatively created control
        paints normally, while the video compiled from Solid JSX is empty. Its frames remain visible when copied to
        canvas.
      </p>

      <button type="button" disabled={started()} onClick={startCamera}>
        {started() ? "Camera started" : "Start camera"}
      </button>

      <section>
        <h2>Control: document.createElement(&quot;video&quot;)</h2>
        <div class="video-frame" ref={(container) => container.append(controlVideo)} />
      </section>

      <section>
        <h2>Reproduction: video compiled from Solid JSX</h2>
        <div class="video-frame">
          <video ref={solidVideo} width="320" height="240" autoplay muted playsinline />
        </div>
      </section>

      <section>
        <h2>Canvas copied from the Solid JSX video</h2>
        <canvas ref={canvas} width="320" height="240" />
      </section>

      <section>
        <h2>Media state</h2>
        <pre>{status()}</pre>
      </section>
    </main>
  );
};

render(() => <App />, document.querySelector("#root"));
