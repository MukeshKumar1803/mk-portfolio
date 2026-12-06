export const principles = [
  {
    number: '01',
    title: 'Ship the whole path',
    body: 'I do not stop at the component. I own the API contract, the database policy, the deploy, and the first production failure.',
  },
  {
    number: '02',
    title: 'Design for the failure mode',
    body: 'Background suspension, expired tokens, flaky third-party APIs: the interesting engineering is in what happens when the happy path breaks.',
  },
  {
    number: '03',
    title: 'Make it measurable',
    body: 'Performance budgets, accessibility checks, and real-device testing are part of the definition of done, not a cleanup phase.',
  },
] as const;
