// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import DynamicForm from '@/features/forms/DynamicForm'
import { forms } from '@/features/forms/formsConfig'

test('first step has Next only and blocks until the branch is chosen', async () => {
  render(<QueryClientProvider client={new QueryClient()}><DynamicForm type="general" form={forms.general} onDone={() => {}} /></QueryClientProvider>)
  expect(screen.queryByText('Previous')).toBeNull()
  expect(screen.getByText('Next')).toBeTruthy()
  fireEvent.click(screen.getByText('Next'))
  await waitFor(() => expect(screen.getByRole('button', { name: /Select branch/ }).getAttribute('aria-current')).toBe('step'))
  expect(screen.queryByText('Previous')).toBeNull()
})
