import AlunoForm from "../aluno-form"

export default async function EditarAlunoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <AlunoForm key={id} mode="edit" alunoId={Number(id)} />
}
