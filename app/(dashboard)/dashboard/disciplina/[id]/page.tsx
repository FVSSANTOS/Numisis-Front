import DisciplinaForm from "../disciplina-form"

export default async function EditarDisciplinaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <DisciplinaForm key={id} mode="edit" disciplinaId={Number(id)} />
}
