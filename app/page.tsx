import { Container } from "@/components/Container/Container"
import { PageHeader } from "@/components/PageHeader/PageHeader"
import { ComponentCatalog } from "@/components/ComponentCatalog/ComponentCatalog"
import { componentCatalog } from "@/lib/component-catalog.generated"

export default function HomePage() {
  return (
    <>
      <PageHeader title="無障礙元件指南" className="desktop:py-60" />
      <Container as="section" className="py-48 desktop:py-60">
        <ComponentCatalog entries={componentCatalog} />
      </Container>
    </>
  )
}
