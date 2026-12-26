import { useState } from "react";
import ContactUs from "./contactUs";
import SupportQueries from "./supportQueries";

const SupportPage = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <ContactUs onSent={() => setRefreshKey((value) => value + 1)} />
      <div className="section support-page-queries">
        <SupportQueries refreshKey={refreshKey} />
      </div>
    </>
  );
};

export default SupportPage;
