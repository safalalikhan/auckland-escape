// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Availability } from '../components/Availability';
import { initialState } from '../services/availability';
import App from '../App';
afterEach(() => {
  cleanup();
  localStorage.clear();
  window.location.hash = '';
});
function Harness({ onGenerate }: { onGenerate: () => void }) {
  const [state, setState] = useState(initialState);
  return <Availability state={state} onChange={setState} onGenerate={onGenerate} />;
}
describe('availability journey', () => {
  it('keeps generation locked until every date is explicitly reviewed and relocks on edits', async () => {
    const user = userEvent.setup(),
      generate = vi.fn();
    render(<Harness onGenerate={generate} />);
    const button = screen.getByRole('button', { name: 'Plan' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    for (let i = 0; i < 5; i++) {
      await user.click(screen.getByRole('button', { name: 'Fully available' }));
      expect(button.disabled).toBe(true);
      await user.click(screen.getByRole('button', { name: 'Save & complete day' }));
      expect(button.disabled).toBe(i < 4);
    }
    await user.click(button);
    expect(generate).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Unavailable all day' }));
    expect(button.disabled).toBe(true);
  });
  it('adds two separate same-day shifts, edits one, and deletes the other', async () => {
    const user = userEvent.setup();
    render(<Harness onGenerate={() => {}} />);
    for (const [label, start, end] of [
      ['Morning shift', '09:00', '12:00'],
      ['Evening shift', '18:00', '22:00'],
    ]) {
      await user.click(screen.getByRole('button', { name: 'Add commitment' }));
      await user.type(screen.getByLabelText('Label (optional)'), label);
      fireEvent.change(screen.getByLabelText('Start time'), { target: { value: start } });
      fireEvent.change(screen.getByLabelText('End time'), { target: { value: end } });
      await user.click(screen.getByRole('button', { name: 'Save commitment' }));
    }
    expect(screen.getByText('Morning shift')).toBeTruthy();
    expect(screen.getByText('Evening shift')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Edit Morning shift/ }));
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '13:00' } });
    await user.click(screen.getByRole('button', { name: 'Save commitment' }));
    expect(screen.getByText(/9:00 am–1:00 pm/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Delete Evening shift/ }));
    expect(screen.queryByText('Evening shift')).toBeNull();
    expect(screen.getByText('Morning shift')).toBeTruthy();
  });
  it('reports invalid ranges and prevents silently clearing shifts', async () => {
    const user = userEvent.setup();
    render(<Harness onGenerate={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Add commitment' }));
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '08:00' } });
    await user.click(screen.getByRole('button', { name: 'Save commitment' }));
    expect(screen.getByRole('alert').textContent).toMatch(/End must be after/);
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '12:00' } });
    await user.click(screen.getByRole('button', { name: 'Save commitment' }));
    await user.click(screen.getByRole('button', { name: 'Fully available' }));
    expect(screen.getByRole('alert').textContent).toMatch(/Remove the commitments/);
  });
  it('shows all five itinerary days first, then commitments, then results', async () => {
    const user=userEvent.setup();
    render(<App/>);
    expect(screen.getByRole('heading',{level:1}).textContent).toContain('Auckland');
    expect(screen.getByRole('heading',{name:'Gardens, then the road south'})).toBeTruthy();
    expect(screen.queryByRole('button',{name:'Plan'})).toBeNull();
    expect(screen.queryByRole('heading',{name:'Here’s what you can join.'})).toBeNull();
    await user.click(screen.getByRole('button',{name:'Add my commitments'}));
    for(let i=0;i<5;i++){
      await user.click(screen.getByRole('button',{name:'Fully available'}));
      await user.click(screen.getByRole('button',{name:'Save & complete day'}));
    }
    await user.click(screen.getByRole('button',{name:'Plan'}));
    expect(screen.getByRole('heading',{name:'Here’s what you can join.'})).toBeTruthy();
    expect(screen.getAllByText(/Attend fully/).length).toBeGreaterThan(0);
    cleanup();render(<App/>);
    expect(screen.getByRole('heading',{name:'Here’s what you can join.'})).toBeTruthy();
    await user.click(screen.getByRole('button',{name:'Unavailable all day'}));
    expect(screen.queryByRole('heading',{name:'Here’s what you can join.'})).toBeNull();
  });
});
