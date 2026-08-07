import MatriculaForm from "../matricula-form"

export default async function EditarMatriculaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <MatriculaForm key={id} mode="edit" matriculaId={Number(id)} />
}
