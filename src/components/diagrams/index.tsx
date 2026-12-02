import type { DiagramSlug } from '../../data/content'
import AtlasDiagram from './AtlasDiagram'
import DocuRagDiagram from './DocuRagDiagram'
import MultiAgentDiagram from './MultiAgentDiagram'

const byslug = { docurag: DocuRagDiagram, 'multi-agent': MultiAgentDiagram, 'tyrvon-atlas': AtlasDiagram }

/** Lazy-loaded chunk: every project diagram + the shared engine. */
export default function ProjectDiagram({ slug, mode }: { slug: DiagramSlug; mode: 'card' | 'full' }) {
  const D = byslug[slug]
  return <D mode={mode} />
}
