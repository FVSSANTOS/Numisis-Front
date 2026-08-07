import TurmaForm from "../turma-form"

export default async function EditarTurmaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <TurmaForm key={id} mode="edit" turmaId={Number(id)} />
}
