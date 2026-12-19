// Hand-authored toy inputs. These numbers are not model measurements.
(function (scope) {
  const examples = [
    {
      name: 'Stationery',
      question: 'A notebook and a pen cost 86¢ together. The notebook costs 60¢ more. How much is the pen?',
      reference: '13¢',
      solution: 'Subtract the 60¢ difference. The remaining 26¢ buys two pens, so each pen costs 13¢.',
      focus: 3,
      rows: [
        ['26¢', [14, 15, 14, 15, 16, 13, 16, 15, 14, 16, 17, 15, 14, 13, 14, 15, 13, 14, 13, 14], '86 − 60 = 26. This gives the combined cost of two pens.'],
        ['26¢', [15, 15, 16, 14, 15, 14, 13, 16, 15, 14, 13, 14, 13, 12, 14, 13, 12, 13, 14, 13], '60 + 26 = 86. The sum works, but the difference is only 34¢.'],
        ['26¢', [13, 15, 13, 14, 13, 14, 12, 14, 13, 14, 15, 13, 12, 14, 15, 13, 14, 12, 14, 14], 'Treating 60¢ as the notebook price leaves 26¢ for the pen.'],
        ['13¢', [10, 11, 13, 12, 14, 13, 12, 14, 15, 14, 16, 15, 14, 16, 15, 17, 16, 17, 17, 18], '2p + 60 = 86. Solving for p gives 13¢.'],
        ['13¢', [11, 12, 11, 13, 12, 13, 15, 14, 15, 13, 14, 15, 16, 14, 16, 15, 16, 16, 17, 16], '73 + 13 = 86 and 73 − 13 = 60. Both conditions hold.']
      ]
    },
    {
      name: 'Two discounts',
      question: 'A $100 jacket is discounted by 20%, then by 10% of its new price. What do you pay?',
      reference: '$72',
      solution: 'After the first discount the jacket costs $80. The second discount saves $8, leaving $72.',
      focus: 0,
      rows: [
        ['$72', [11, 12, 14, 13, 12, 14, 15, 16, 15, 17, 15, 15, 16, 15, 18, 16, 17, 17, 18, 18], '100 × 0.80 × 0.90 = 72.'],
        ['$70', [14, 15, 16, 13, 15, 15, 14, 16, 16, 14, 12, 14, 12, 14, 12, 13, 14, 12, 13, 13], 'Adding the discount rates gives 30%, but the two discounts have different bases.'],
        ['$72', [12, 12, 11, 13, 12, 13, 15, 14, 13, 15, 16, 14, 15, 16, 16, 15, 16, 17, 16, 17], 'The two savings add to $20 + $8 = $28.'],
        ['$80', [12, 14, 13, 15, 13, 12, 15, 13, 15, 16, 14, 15, 16, 15, 14, 16, 14, 15, 14, 15], '100 − 20 = 80. This stops after one discount.'],
        ['$72', [10, 12, 12, 14, 13, 12, 14, 14, 13, 14, 15, 15, 16, 18, 15, 18, 17, 16, 17, 19], '90% of $80 is $72.']
      ]
    },
    {
      name: 'Average speed',
      question: 'A cyclist rides 12 km out at 12 km/h and 12 km back at 24 km/h. What is the average speed in km/h?',
      reference: '16',
      solution: 'The legs take 1 hour and 0.5 hours. Divide 24 km by 1.5 hours to get 16 km/h. A rising confidence curve can still accompany a wrong answer.',
      focus: 3,
      rows: [
        ['16', [13, 14, 15, 13, 14, 15, 14, 16, 13, 15, 14, 15, 16, 14, 15, 16, 17, 15, 15, 16], '24 ÷ (12/12 + 12/24) = 16.'],
        ['16', [14, 14, 15, 13, 15, 16, 14, 16, 15, 16, 15, 13, 15, 16, 15, 16, 14, 15, 15, 14], 'Equal distances give a harmonic mean of 2 ÷ (1/12 + 1/24) = 16.'],
        ['16', [14, 13, 16, 14, 15, 13, 14, 15, 14, 15, 15, 13, 15, 16, 14, 16, 15, 16, 14, 15], '90 minutes covers 24 km. That scales to 16 km in 60 minutes.'],
        ['18', [9, 10, 11, 10, 13, 12, 13, 15, 14, 16, 15, 17, 16, 17, 19, 17, 18, 19, 19, 20], '(12 + 24) ÷ 2 = 18. This assumes equal time at each speed.'],
        ['18', [10, 12, 13, 11, 12, 14, 15, 13, 14, 16, 15, 17, 16, 18, 16, 18, 17, 19, 18, 19], 'The midpoint of 12 and 24 is 18. The slower leg takes longer.']
      ]
    }
  ].map(({ rows, ...q }) => ({ ...q, synthetic: true,
    traces: rows.map(([extracted_answer, confs, note]) => ({ extracted_answer, confs, note }))
  }));
  if (typeof module !== 'undefined' && module.exports) module.exports = examples;
  else scope.TraceExamples = examples;
})(globalThis);
