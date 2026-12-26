/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import defaultBadge from "../../assets/badge-default.svg";

const imageSrc = (src) => (typeof src === "string" && src.trim() ? src.trim() : defaultBadge);

/** Shows the badge art, or the default mark when the URL is missing or fails. */
const BadgeImage = ({ src, alt = "" }) => {
  const [current, setCurrent] = useState(() => imageSrc(src));

  useEffect(() => {
    setCurrent(imageSrc(src));
  }, [src]);

  return (
    <img
      src={current}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (current !== defaultBadge) setCurrent(defaultBadge);
      }}
    />
  );
};

export default BadgeImage;
export { defaultBadge };
