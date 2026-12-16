// @vitest-environment jsdom
import { useState } from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useModalEscape } from '../useModalEscape';
import SearchableCommunitySelect from '../../components/SearchableCommunitySelect';

function TestModal({ isOpen, onClose, disabled = false, label = 'Test Modal', children }) {
  useModalEscape(isOpen, onClose, { disabled });
  if (!isOpen) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={label}>
      {children}
    </div>
  );
}

describe('useModalEscape', () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
  });

  it('closes an open modal when Escape is pressed on document or window', () => {
    const onClose = vi.fn();
    render(<TestModal isOpen={true} onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('does not close when disabled is true and does not leak Escape to an underlying modal', () => {
    const onCloseBase = vi.fn();
    const onCloseTop = vi.fn();
    render(
      <>
        <TestModal isOpen={true} onClose={onCloseBase} label="Base Modal" />
        <TestModal isOpen={true} onClose={onCloseTop} disabled={true} label="Top Modal" />
      </>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseTop).not.toHaveBeenCalled();
    expect(onCloseBase).not.toHaveBeenCalled();
  });

  it('does not close when a SweetAlert2 container is currently open in the DOM', () => {
    const onClose = vi.fn();
    render(<TestModal isOpen={true} onClose={onClose} />);

    const swalEl = document.createElement('div');
    swalEl.className = 'swal2-container';
    document.body.appendChild(swalEl);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    swalEl.remove();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores IME composing or already defaultPrevented Escape events', () => {
    const onClose = vi.fn();
    render(<TestModal isOpen={true} onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape', isComposing: true });
    expect(onClose).not.toHaveBeenCalled();

    const preventedEvent = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    preventedEvent.preventDefault();
    window.dispatchEvent(preventedEvent);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes stacked modals in LIFO order (topmost first, underlying second)', () => {
    function StackedHarness() {
      const [firstOpen, setFirstOpen] = useState(true);
      const [secondOpen, setSecondOpen] = useState(true);
      return (
        <>
          <TestModal isOpen={firstOpen} onClose={() => setFirstOpen(false)} label="First Modal" />
          <TestModal isOpen={secondOpen} onClose={() => setSecondOpen(false)} label="Second Modal" />
        </>
      );
    }

    render(<StackedHarness />);
    expect(screen.getByRole('dialog', { name: 'First Modal' })).toBeTruthy();
    expect(screen.getByRole('dialog', { name: 'Second Modal' })).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Second Modal' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'First Modal' })).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'First Modal' })).toBeNull();
  });

  it('lets SearchableCommunitySelect capture Escape first before closing the parent modal', () => {
    function SelectInModalHarness() {
      const [modalOpen, setModalOpen] = useState(true);
      const [selectedId, setSelectedId] = useState('');
      useModalEscape(modalOpen, () => setModalOpen(false));
      if (!modalOpen) return null;
      return (
        <div role="dialog" aria-modal="true" aria-label="Modal With Select">
          <SearchableCommunitySelect
            komunitasList={[{ komunitas_id: 1, nama_komunitas: 'Komunitas Keuangan' }]}
            value={selectedId}
            onChange={setSelectedId}
            placeholder="Pilih komunitas..."
          />
        </div>
      );
    }

    render(<SelectInModalHarness />);
    const triggerBtn = screen.getByRole('button', { name: /Pilih komunitas/i });
    fireEvent.click(triggerBtn);

    expect(screen.getByRole('listbox')).toBeTruthy();

    // First Escape closes only the inner combobox listbox
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Modal With Select' })).toBeTruthy();

    // Second Escape closes the parent modal
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Modal With Select' })).toBeNull();
  });
});
