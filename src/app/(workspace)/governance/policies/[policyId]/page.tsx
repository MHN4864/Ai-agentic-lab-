import { ContentContainer } from "@/components/layout";
import { PolicyDetail } from "@/features/governance/policies-pages";

export default async function GovernancePolicyPage(
  props: PageProps<"/governance/policies/[policyId]">,
) {
  const { policyId } = await props.params;

  return (
    <ContentContainer>
      <PolicyDetail policyId={policyId} />
    </ContentContainer>
  );
}
