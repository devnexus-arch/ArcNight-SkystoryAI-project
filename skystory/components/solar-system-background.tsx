import React from "react";

const planets = [
  { name: "Mercury", orbit: "orbit-mercury", planet: "planet-mercury" },
  { name: "Venus", orbit: "orbit-venus", planet: "planet-venus" },
  { name: "Earth", orbit: "orbit-earth", planet: "planet-earth" },
  { name: "Mars", orbit: "orbit-mars", planet: "planet-mars" },
  { name: "Jupiter", orbit: "orbit-jupiter", planet: "planet-jupiter" },
  { name: "Saturn", orbit: "orbit-saturn", planet: "planet-saturn" },
];

export default function SolarSystemBackground() {
  return (
    <div className="solar-system-background" aria-hidden="true">
      <div className="solar-stars solar-stars-a" />
      <div className="solar-stars solar-stars-b" />
      <div className="solar-system-stage">
        <div className="solar-sun" />
        {planets.map((planet) => (
          <div
            key={planet.name}
            className={`solar-orbit ${planet.orbit}`}
            title={planet.name}
          >
            <span className={`solar-planet ${planet.planet}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
