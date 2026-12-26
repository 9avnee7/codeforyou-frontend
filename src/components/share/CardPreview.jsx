/* eslint-disable react/prop-types */
import { forwardRef, useEffect, useRef, useState } from "react";
import { drawCard, loadCardAssets } from "./cardCanvas";

/** The canvas shown here is the same one that gets downloaded. */
const CardPreview = forwardRef(function CardPreview({ profile, options }, ref) {
  const own = useRef(null);
  const canvas = ref || own;
  const [assets, setAssets] = useState(null);

  useEffect(() => {
    let active = true;
    loadCardAssets(profile).then((loaded) => active && setAssets(loaded));
    return () => {
      active = false;
    };
  }, [profile]);

  useEffect(() => {
    // Assets belong to a profile, so wait until both match.
    if (assets && canvas.current && assets.logos.length === profile.platforms.length) drawCard(canvas.current, profile, options, assets);
  }, [assets, profile, options, canvas]);

  return <canvas ref={canvas} className={`card-canvas is-${options.shape}${options.corners === "sharp" ? " is-sharp" : ""}`} role="img" aria-label={`Card for ${profile.name}`} />;
});

export default CardPreview;
