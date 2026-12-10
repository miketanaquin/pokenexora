import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const alt = "PokéNexora. Discover. Explore. Evolve.";
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "70px",
        color: "#f8fafc",
        background: "radial-gradient(circle at 77% 42%, #55401b, #0b0e19 56%)",
      }}
    >
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 65,
          top: 72,
          width: 485,
          height: 485,
          border: "2px solid #ffcb0544",
          borderRadius: "50%",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 350,
            height: 350,
            border: "2px solid #ffcb0544",
            borderRadius: "50%",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 145,
              height: 145,
              border: "3px solid #ffcb05",
              borderRadius: "50%",
            }}
          />
        </div>
      </div>
      <span style={{ fontSize: 24, color: "#ffcb05", letterSpacing: 5 }}>
        NATIONAL POKÉDEX
      </span>
      <span style={{ fontSize: 128, fontWeight: 800, letterSpacing: -10 }}>
        PokéNexora<span style={{ color: "#ffcb05" }}>.</span>
      </span>
      <span style={{ fontSize: 38, color: "#cad3e2" }}>
        Discover. Explore. Evolve.
      </span>
    </div>,
    size,
  );
}
