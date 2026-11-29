// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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
const hero = (text: string) => screen.findByText(money(text), { selector: '.debt-hero__amount' })

describe('приложение целиком', () => {
  it('павильон → магазин → человек → долг → оплата → отмена → главный экран', async () => {
    render(<App />)
    await screen.findByText(/Павильонов пока нет/)

    // Павильон, магазин и человек создаются прямо из потока.
    click(/^\s*Павильон$/)
    type('Название павильона', 'Павильон 3')
    click(/Добавить павильон/)
    await screen.findByRole('heading', { name: 'Павильон 3' })

    click(/Добавить магазин/)
    type('Название магазина', 'Магазин №14')
    click(/Добавить магазин/)
    await screen.findByRole('heading', { name: 'Магазин №14' })

    click(/Добавить человека/)
    type('Имя', 'Ахмад ака')
    click(/Добавить человека/)
    await screen.findByRole('heading', { name: 'Ахмад ака' })
    expect(await screen.findByText('Долга нет', { selector: '.debt-hero__amount' })).toBeTruthy()

    // Долг «300к».
    click(/^\s*Долг/)
    type('Сумма долга', '300к')
    click(money('Записать долг 300 000 сум'))
    await hero('300 000')

    // Оплата быстрой кнопкой.
    click(/^\s*Оплата/)
    click(money('50 000'))
    click(money('Принять 50 000 сум'))
    await hero('250 000')

    // Отмена последней операции с подтверждением.
    click(/Отменить последнюю операцию/)
    await screen.findByText('Отменить эту операцию?')
    expect(screen.getByText('Оплата')).toBeTruthy()
    click('Да, отменить')
    await hero('300 000')
    expect(screen.getByText(/отменено/)).toBeTruthy()

    // Назад: магазин и павильон показывают сумму долгов своих людей.
    click('Назад')
    await screen.findByText('1 должник из 1 человека')
    await hero('300 000')
    click('Назад')
    await screen.findByText('Долг по павильону')
    await hero('300 000')
    click('Назад')
    await screen.findByText(/1 магазин · 1 должник/)

    // Поиск человека.
    type('Найти человека', 'ахм')
    expect(screen.getByRole('button', { name: /Ахмад ака/ })).toBeTruthy()
    type('Найти человека', 'нет такого')
    expect(screen.getByText(/Никого не нашли/)).toBeTruthy()
  })
})
