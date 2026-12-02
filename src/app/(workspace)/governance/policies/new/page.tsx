import { ContentContainer } from "@/components/layout";
import { PolicyEditor } from "@/features/governance/policies-pages";

export default function NewGovernancePolicyPage() {
  return (
    <ContentContainer>
      <PolicyEditor mode="create" />
    </ContentContainer>
  );
}
