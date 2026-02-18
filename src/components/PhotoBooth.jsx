import React, { useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import "./PhotoBooth.css";

const videoConstraints = {
  width: 400,
  height: 400,
  facingMode: "user",
};

export default function PhotoBooth() {
  const webcamRef = useRef(null);
  const [images, setImages] = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [filter, setFilter] = useState("none");
  const [capturing, setCapturing] = useState(false);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImages((prev) => [...prev, imageSrc]);
  }, []);

  const startPhotoStrip = () => {
    setImages([]);
    setCapturing(true);
    let shots = 0;

    const takeShot = () => {
      let counter = 3;
      setCountdown(counter);

      const countdownInterval = setInterval(() => {
        counter--;
        if (counter === 0) {
          clearInterval(countdownInterval);
          setCountdown(null);
          capture();
          shots++;

          if (shots < 4) {
            setTimeout(takeShot, 1000);
          } else {
            setCapturing(false);
          }
        } else {
          setCountdown(counter);
        }
      }, 1000);
    };

    takeShot();
  };

  const downloadStrip = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 1600;
    const ctx = canvas.getContext("2d");

    images.forEach((img, index) => {
      const image = new Image();
      image.src = img;
      image.onload = () => {
        ctx.drawImage(image, 0, index * 400, 400, 400);

        if (index === images.length - 1) {
          const link = document.createElement("a");
          link.download = "photostrip.png";
          link.href = canvas.toDataURL();
          link.click();
        }
      };
    });
  };

  const retake = () => {
    setImages([]);
  };

  return (
    <div className="booth-container">
      <h1>📸 Photo Booth</h1>

      <div className="camera-section">
        {images.length < 4 && (
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/png"
            videoConstraints={videoConstraints}
            className="webcam"
            style={{ filter: filter }}
          />
        )}

        {countdown && <div className="countdown">{countdown}</div>}
      </div>

      <div className="controls">
        <button onClick={startPhotoStrip} disabled={capturing}>
          Start Photo Strip
        </button>

        <select onChange={(e) => setFilter(e.target.value)}>
          <option value="none">Normal</option>
          <option value="grayscale(100%)">Black & White</option>
          <option value="sepia(100%)">Sepia</option>
          <option value="brightness(120%)">Bright</option>
          <option value="contrast(150%)">Contrast</option>
        </select>
      </div>

      {images.length === 4 && (
        <div className="strip-section">
          <div className="photo-strip">
            {images.map((img, index) => (
              <img key={index} src={img} alt="strip" />
            ))}
          </div>

          <div className="strip-buttons">
            <button onClick={downloadStrip}>Download Strip</button>
            <button onClick={retake}>Retake</button>
          </div>
        </div>
      )}
    </div>
  );
}
