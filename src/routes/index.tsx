import { createFileRoute } from '@tanstack/react-router'
import BudgetPlanner from '../components/BudgetPlanner'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return <BudgetPlanner />
}
