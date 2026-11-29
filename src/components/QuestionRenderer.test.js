import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ScreeningProvider } from '../context/ScreeningContext';
import QuestionRenderer from './QuestionRenderer';

test('report allows multiple selections before continuing, and back restores the question', () => {
  render(<MemoryRouter><ScreeningProvider><QuestionRenderer /></ScreeningProvider></MemoryRouter>);
  const click = text => fireEvent.click(screen.getByRole('button', { name: text }));
  click('هیچ کدام');
  click('بین 18 تا 44 سال');
  // Walk the existing options by their visible order through screening history.
  const option = index => fireEvent.click(document.querySelectorAll('.option-btn')[index]);
  option(1); // no previous FIT
  option(0); // previous colonoscopy
  option(1); // abnormal report
  option(1);
  option(2);
  expect(document.querySelectorAll('.option-btn.selected')).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'ادامه' }).disabled).toBe(false);
  click('ادامه');
  expect(document.querySelectorAll('.option-btn')).toHaveLength(3);
  click('بازگشت');
  expect(document.querySelectorAll('.option-btn')).toHaveLength(6);
  expect(screen.getByRole('button', { name: 'ادامه' }).disabled).toBe(true);
});
