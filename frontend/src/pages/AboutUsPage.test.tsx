import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AboutUsPage } from './AboutUsPage';

describe('AboutUsPage', () => {
  it('renders all four group members with their roles', () => {
    render(<AboutUsPage />);

    expect(screen.getByText('Fawwaz Maulana')).toBeInTheDocument();
    expect(screen.getByText('Front-End')).toBeInTheDocument();

    expect(screen.getByText('M. Bintang Rayhan Fahrezy')).toBeInTheDocument();
    expect(screen.getByText('UI/UX')).toBeInTheDocument();

    expect(
      screen.getByText('Ida Bagus Pranandia Tantra'),
    ).toBeInTheDocument();
    expect(screen.getByText('QA')).toBeInTheDocument();

    expect(
      screen.getByText('M. Ihsan Firjatullah Al Khasaf'),
    ).toBeInTheDocument();
    expect(screen.getByText('Back-End')).toBeInTheDocument();
  });
});
