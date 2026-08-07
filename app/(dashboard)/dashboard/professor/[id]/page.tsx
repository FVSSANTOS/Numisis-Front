import ProfessorForm from "../professor-form"

export default async function EditarProfessorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ProfessorForm key={id} mode="edit" professorId={Number(id)} />
}
