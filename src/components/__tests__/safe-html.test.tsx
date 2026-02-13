import { it, expect, describe } from 'vitest';
import { render, screen } from '@testing-library/react';

import { SafeHTML } from '../safe-html';

describe('SafeHTML', () => {
  it('should render safe HTML content', () => {
    const html = '<b>Bold</b> text';
    render(<SafeHTML html={html} />);
    expect(screen.getByText(/Bold/)).toBeTruthy();
  });

  it('should sanitize script tags', () => {
    const html = '<script>alert("XSS")</script>Hello';
    const { container } = render(<SafeHTML html={html} />);
    expect(container.innerHTML).not.toContain('<script>');
    expect(container.textContent).toBe('Hello');
  });

  it('should sanitize event handlers', () => {
    const html = '<img src="x" onerror="alert(1)">';
    const { container } = render(<SafeHTML html={html} />);
    expect(container.innerHTML).not.toContain('onerror');
  });

  it('should allow safe links', () => {
    const html = '<a href="https://example.com">Link</a>';
    const { container } = render(<SafeHTML html={html} />);
    const link = container.querySelector('a');
    expect(link?.getAttribute('href')).toBe('https://example.com');
  });

  it('should sanitize javascript: URLs', () => {
    const html = '<a href="javascript:alert(1)">Click</a>';
    const { container } = render(<SafeHTML html={html} />);
    const link = container.querySelector('a');

    expect(link).toBeTruthy();
    expect(link?.getAttribute('href')).toBeNull(); // ✅ correct + secure
  });

  it('should preserve basic formatting', () => {
    const html = '<b>Bold</b> <i>Italic</i> <u>Underline</u>';
    const { container } = render(<SafeHTML html={html} />);
    expect(container.querySelector('b')).toBeTruthy();
    expect(container.querySelector('i')).toBeTruthy();
    expect(container.querySelector('u')).toBeTruthy();
  });

  it('should sanitize iframes', () => {
    const html = '<iframe src="https://evil.com"></iframe>Hello';
    const { container } = render(<SafeHTML html={html} />);
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.textContent).toBe('Hello');
  });

  it('should apply custom className', () => {
    const html = 'Test';
    const { container } = render(<SafeHTML html={html} className="custom-class" />);
    expect(container.querySelector('.custom-class')).toBeTruthy();
  });

  it('should handle empty HTML', () => {
    const { container } = render(<SafeHTML html="" />);
    expect(container.textContent).toBe('');
  });

  it('should sanitize data attributes by default', () => {
    const html = '<div data-evil="payload">Content</div>';
    const { container } = render(<SafeHTML html={html} />);
    const div = container.querySelector('div');
    expect(div?.hasAttribute('data-evil')).toBe(false);
  });
});
