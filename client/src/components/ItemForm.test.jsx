// Tests for ItemForm. Feature 2 Items (Selim).
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ItemForm from './ItemForm.jsx';

// ItemForm shows an ItemCard preview, and ItemCard can contain a Link, so a router is needed
function renderForm(onSubmit) {
  render(
    <MemoryRouter>
      <ItemForm onSubmit={onSubmit} />
    </MemoryRouter>
  );
}

describe('ItemForm', () => {
  it('shows a message under each missing field and does not send the form', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderForm(onSubmit);

    await user.click(screen.getByRole('button', { name: 'Post this found item' }));

    expect(screen.getByText('Please write a title')).toBeInTheDocument();
    expect(screen.getByText('Please choose a category')).toBeInTheDocument();
    expect(screen.getByText('Please write where you found it')).toBeInTheDocument();
    expect(screen.getByText('A found item needs a photo')).toBeInTheDocument();
    expect(screen.getByText('Write a question only the owner can answer')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('hides the question and makes the photo optional for a lost item', async () => {
    const user = userEvent.setup();
    renderForm(vi.fn());

    await user.click(screen.getByLabelText('I lost something'));

    expect(screen.queryByLabelText('Question for the owner')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Photo (optional)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Post this lost item' })).toBeInTheDocument();
  });

  it('sends a correct lost item without a photo', async () => {
    const onSubmit = vi.fn().mockResolvedValue();
    const user = userEvent.setup();
    renderForm(onSubmit);

    await user.click(screen.getByLabelText('I lost something'));
    await user.type(screen.getByLabelText('Title'), 'Black Casio calculator');
    await user.selectOptions(screen.getByLabelText('Category'), 'Electronics');
    await user.selectOptions(screen.getByLabelText('Campus'), 'CST');
    await user.type(screen.getByLabelText('Where exactly?'), 'ESIB, building B, room 204');
    // Date inputs are simpler to fill with fireEvent in the test browser
    fireEvent.change(screen.getByLabelText('Date lost'), { target: { value: '2026-01-10' } });
    await user.click(screen.getByRole('button', { name: 'Post this lost item' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'lost',
        title: 'Black Casio calculator',
        category: 'Electronics',
        campus: 'CST',
        date: '2026-01-10',
        photoUrl: '',
        verifyQuestion: '',
      })
    );
  });

  it('shows the message when sending fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Your session has expired, please log in again'));
    const user = userEvent.setup();
    renderForm(onSubmit);

    await user.click(screen.getByLabelText('I lost something'));
    await user.type(screen.getByLabelText('Title'), 'Grey backpack');
    await user.selectOptions(screen.getByLabelText('Category'), 'Bags');
    await user.selectOptions(screen.getByLabelText('Campus'), 'CSM');
    await user.type(screen.getByLabelText('Where exactly?'), 'Pharmacy cafeteria');
    fireEvent.change(screen.getByLabelText('Date lost'), { target: { value: '2026-01-09' } });
    await user.click(screen.getByRole('button', { name: 'Post this lost item' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Your session has expired, please log in again');
  });
});
