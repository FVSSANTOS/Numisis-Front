import CursoForm from "../curso-form"

export default async function EditarCursoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <CursoForm key={id} mode="edit" cursoId={Number(id)} />
}
