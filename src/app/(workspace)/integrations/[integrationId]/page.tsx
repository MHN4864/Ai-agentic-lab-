import { ContentContainer } from "@/components/layout";
import { IntegrationDetail } from "@/features/integrations/integration-detail";

export default async function IntegrationDetailPage(
  props: PageProps<"/integrations/[integrationId]">,
) {
  const { integrationId } = await props.params;

  return (
    <ContentContainer>
      <IntegrationDetail integrationId={integrationId} />
    </ContentContainer>
  );
}
