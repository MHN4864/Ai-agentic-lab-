import { ContentContainer } from "@/components/layout";
import { PolicyEditor } from "@/features/governance/policies-pages";

export default async function EditGovernancePolicyPage(
  props: PageProps<"/governance/policies/[policyId]/edit">,
) {
  const { policyId } = await props.params;

  return (
    <ContentContainer>
      <PolicyEditor mode="edit" policyId={policyId} />
    </ContentContainer>
  );
}
