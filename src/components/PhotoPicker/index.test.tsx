import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import PhotoPicker from '@/components/PhotoPicker';

function Picker() {
  const [file, setFile] = useState<File | null>(null);
  return <PhotoPicker label="Foto" value={file} onChange={setFile} />;
}

describe('PhotoPicker', () => {
  it('escolhe, mostra a prévia e tira a foto', async () => {
    URL.createObjectURL = () => 'blob:previa';
    URL.revokeObjectURL = () => {};
    render(<Picker />);

    await userEvent.upload(
      screen.getByLabelText('Foto'),
      new File(['x'], 'lago.jpg', { type: 'image/jpeg' })
    );
    expect(screen.getByRole('img', { name: 'Prévia da foto escolhida' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trocar foto' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Tirar foto' }));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('recusa tipo e tamanho fora do aceito', async () => {
    render(<Picker />);
    const input = screen.getByLabelText('Foto');

    await userEvent.upload(input, new File(['x'], 'doc.gif', { type: 'image/gif' }), {
      applyAccept: false,
    });
    expect(screen.getByText('Use uma foto JPEG, PNG ou WebP.')).toBeInTheDocument();

    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'grande.png', {
      type: 'image/png',
    });
    await userEvent.upload(input, big);
    expect(screen.getByText('A foto passa de 5 MB. Escolha uma menor.')).toBeInTheDocument();
  });
});
