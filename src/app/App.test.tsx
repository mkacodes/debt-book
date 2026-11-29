// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { App } from './App'

beforeAll(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(cleanup)

const money = (text: string) => new RegExp(text.replaceAll(' ', '\\s'))
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('приложение целиком', () => {
  it('магазин → взял → оплата → отмена → главный экран', async () => {
    render(<App />)
    await screen.findByText(/Магазинов пока нет/)

    // Новый магазин и павильон прямо из потока.
    click('+ Новый магазин')
    type('Название магазина', 'Ахмад')
    fireEvent.change(screen.getByPlaceholderText('Название павильона'), {
      target: { value: 'Павильон 1' },
    })
    click('OK')
    await screen.findByRole('button', { name: 'Павильон 1', pressed: true })
    click('Создать магазин')
    await screen.findByRole('heading', { name: 'Ахмад' })
    expect(screen.getByText('Долга нет')).toBeTruthy()

    // Взял товар на «300к».
    click('Взял товар')
    type('Товар', 'Рис')
    type('Сумма', '300к')
    click(money('Записать долг 300 000 сум'))
    await screen.findByRole('heading', { name: 'Ахмад' })
    await screen.findByText(money('300 000 сум'), { selector: '.debt--big' })

    // Оплата быстрой кнопкой.
    click('Оплата')
    click(money('50 000'))
    click(money('Принять 50 000 сум'))
    await screen.findByRole('heading', { name: 'Ахмад' })
    await screen.findByText(money('250 000 сум'), { selector: '.debt--big' })

    // Отмена последней операции с подтверждением.
    click(/Отменить последнюю операцию/)
    await screen.findByText('Отменить эту операцию?')
    expect(screen.getByText('Оплата')).toBeTruthy()
    click('Да, отменить')
    await screen.findByText(money('300 000 сум'), { selector: '.debt--big' })
    expect(screen.getByText(/отменено/)).toBeTruthy()

    // Главный экран: магазин в недавних, с долгом.
    click('Назад')
    const recent = (await screen.findByText('Недавние')).closest('section')
    if (!recent) throw new Error('нет блока «Недавние»')
    await within(recent).findByText(money('300 000 сум'))

    // Поиск.
    fireEvent.change(screen.getByLabelText('Найти магазин'), { target: { value: 'ахм' } })
    expect(screen.getAllByRole('button', { name: /Ахмад/ }).length).toBeGreaterThan(0)
    fireEvent.change(screen.getByLabelText('Найти магазин'), { target: { value: 'нет такого' } })
    expect(screen.getByText(/не найден/)).toBeTruthy()
  })
})
