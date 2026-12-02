import { ContentContainer } from "@/components/layout";
import { RoleDetail } from "@/features/governance/roles-pages";

export default async function GovernanceRolePage(
  props: PageProps<"/governance/roles/[roleId]">,
) {
  const { roleId } = await props.params;

  return (
    <ContentContainer>
      <RoleDetail roleId={roleId} />
    </ContentContainer>
  );
}
