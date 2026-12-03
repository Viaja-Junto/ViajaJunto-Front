import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PlacePhoto from '@/components/PlacePhoto';

describe('PlacePhoto', () => {
  it('mostra a foto com o texto alternativo', () => {
    render(<PlacePhoto src="https://fotos.exemplo/gramado.jpg" alt="Foto de Gramado" />);

    expect(screen.getByRole('img', { name: 'Foto de Gramado' })).toHaveAttribute(
      'src',
      'https://fotos.exemplo/gramado.jpg'
    );
  });

  it('sem foto mostra um substituto decorativo, fora da árvore de acessibilidade', () => {
    const { container } = render(<PlacePhoto src={null} alt="Foto de Gramado" />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});
