import { redirect } from 'next/navigation'

export default function Home() {
  // Everyone lands on the dashboard — guests see a preview with a sign-up prompt.
  redirect('/dashboard')
}
