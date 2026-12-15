import { useParams } from "react-router-dom";
import PageScene from "../layout/PageScene";
import { ConsultantPage as LegacyConsultantPage } from "../legacy/SiteAppLegacy";

export default function ConsultantProfilePage() {
  const { slug } = useParams();
  return (
    <PageScene tone="consultant" pageKey="consultant-profile">
      <LegacyConsultantPage key={slug} />
    </PageScene>
  );
}
