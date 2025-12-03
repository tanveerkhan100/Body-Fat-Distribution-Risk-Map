import React, { useState } from 'react';
import './App.css';

export default function App() {
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('female');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [hip, setHip] = useState('');

  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const inputBase =
    'w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    const heightNum = Number(height);
    const weightNum = weight ? Number(weight) : null;
    const waistNum = Number(waist);
    const hipNum = Number(hip);

    if (
      !heightNum ||
      heightNum <= 0 ||
      !waistNum ||
      waistNum <= 0 ||
      !hipNum ||
      hipNum <= 0
    ) {
      setError(
        'Please enter valid values for height, waist, and hip measurements.'
      );
      return;
    }

    // Convert to meters for BMI and WHtR
    const heightM = heightNum / 100;
    const bmi =
      weightNum && weightNum > 0 ? weightNum / (heightM * heightM) : null;

    const whr = waistNum / hipNum;
    const whtr = waistNum / heightNum;

    const centralRisk = classifyCentralRisk(sex, whr, whtr);
    const bmiRisk = bmi ? classifyBmiRisk(bmi) : null;
    const shapeType = classifyShape(sex, whr);

    setResult({
      whr: whr.toFixed(2),
      whtr: whtr.toFixed(2),
      bmi: bmi ? bmi.toFixed(1) : null,
      centralRisk,
      bmiRisk,
      shapeType,
    });
  };

  const classifyCentralRisk = (sex, whr, whtr) => {
    // Based on WHR + WHtR together
    let zone = 'Moderate';
    let text =
      'Your waist measurements suggest a moderate level of central fat distribution. Try to keep active and monitor your waist over time.';

    // WHR thresholds (generalized)
    const highWhr = sex === 'male' ? 0.9 : 0.85;
    const lowWhr = sex === 'male' ? 0.85 : 0.8;

    // WHtR thresholds (general guideline)
    // <0.5: lower risk, 0.5–0.6: elevated, >0.6: high
    if (whtr < 0.5 && whr < lowWhr) {
      zone = 'Lower';
      text =
        'Waist relative to height and hip is on the lower side. This usually indicates less abdominal fat, but overall health still depends on lifestyle and other factors.';
    } else if ((whtr >= 0.5 && whtr <= 0.6) || whr >= lowWhr) {
      zone = 'Elevated';
      text =
        'There are some signs of central fat accumulation. Improving diet quality and physical activity may help shift fat away from the abdominal area.';
    }

    if (whtr > 0.6 || whr > highWhr) {
      zone = 'High';
      text =
        'Measures suggest a higher concentration of fat around the abdomen, which is linked with increased cardiometabolic risk. Consider discussing this with a healthcare professional.';
    }

    return { zone, text };
  };

  const classifyBmiRisk = (bmi) => {
    if (bmi < 18.5) {
      return {
        label: 'Underweight range',
        note: 'Body weight is below the general BMI range. In some people this is normal, but it can also relate to low reserves or other health issues.',
      };
    }
    if (bmi < 25) {
      return {
        label: 'Normal BMI range',
        note: 'BMI is in the general “normal” range, but body fat distribution (waist, hips) still matters for health.',
      };
    }
    if (bmi < 30) {
      return {
        label: 'Overweight range',
        note: 'BMI is above the usual “normal” range. Combining this with central fat measures can give a more complete risk picture.',
      };
    }
    return {
      label: 'Obesity range',
      note: 'BMI is in the obesity range. Working with professionals on lifestyle, nutrition, and activity can be helpful.',
    };
  };

  const classifyShape = (sex, whr) => {
    const pearThreshold = sex === 'male' ? 0.9 : 0.85;

    if (whr < pearThreshold) {
      return {
        label: 'More “pear-shaped” distribution',
        description:
          'More weight is carried around hips and thighs relative to the waist. This pattern may be metabolically less risky than heavy abdominal fat, but overall lifestyle still matters.',
      };
    }
    return {
      label: 'More “apple-shaped” distribution',
      description:
        'More weight is carried around the waist and abdomen. This is more strongly associated with cardiometabolic risk than lower-body fat storage.',
    };
  };

  return (
    <div className='min-h-screen bg-gray-100 flex justify-center py-10 px-4'>
      <div className='w-full max-w-md h-fit bg-white shadow-md rounded-xl p-6'>
        <h2 className='text-2xl font-semibold text-center mb-2'>
          Body Fat Distribution Risk Map
        </h2>
        <p className='text-gray-500 text-sm text-center mb-5'>
          Uses waist, hip, height, and (optionally) weight to estimate how your
          body fat is distributed and what that may mean for health. Educational
          use only – not medical advice.
        </p>

        <form onSubmit={handleSubmit} className='space-y-4'>
          {/* Row 1: Age + Sex */}
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-1'>
              <label className='text-sm font-medium block'>Age (years)</label>
              <input
                className={inputBase}
                type='number'
                placeholder='e.g. 30'
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
            <div className='space-y-1'>
              <label className='text-sm font-medium block'>Sex</label>
              <select
                className={inputBase}
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              >
                <option value='female'>Female</option>
                <option value='male'>Male</option>
                <option value='other'>Other / prefer not to say</option>
              </select>
            </div>
          </div>

          {/* Row 2: Height + Weight */}
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-1'>
              <label className='text-sm font-medium block'>Height (cm)</label>
              <input
                className={inputBase}
                type='number'
                placeholder='e.g. 170'
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                required
              />
            </div>
            <div className='space-y-1'>
              <label className='text-sm font-medium block'>
                Weight (kg){' '}
                <span className='text-xs text-gray-400'>(optional)</span>
              </label>
              <input
                className={inputBase}
                type='number'
                placeholder='e.g. 68'
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
          </div>

          {/* Row 3: Waist + Hip */}
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-1'>
              <label className='text-sm font-medium block'>Waist (cm)</label>
              <input
                className={inputBase}
                type='number'
                placeholder='e.g. 80'
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                required
              />
              <p className='text-[11px] text-gray-400'>
                Measure at the narrowest point of the waist or just above the
                navel.
              </p>
            </div>
            <div className='space-y-1'>
              <label className='text-sm font-medium block'>Hip (cm)</label>
              <input
                className={inputBase}
                type='number'
                placeholder='e.g. 100'
                value={hip}
                onChange={(e) => setHip(e.target.value)}
                required
              />
              <p className='text-[11px] text-gray-400'>
                Measure around the widest part of the hips / glutes.
              </p>
            </div>
          </div>

          <button
            type='submit'
            className='w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-sm transition'
          >
            Generate Risk Map
          </button>
        </form>

        {error && (
          <p className='mt-4 bg-red-100 text-red-600 p-3 rounded-lg text-sm'>
            {error}
          </p>
        )}

        {result && (
          <div className='bg-gray-50 p-4 rounded-lg shadow-inner mt-6'>
            <h3 className='text-lg font-medium mb-2'>Distribution Overview</h3>

            <div className='grid grid-cols-2 gap-3 text-sm text-gray-700'>
              <div>
                <p>
                  Waist–Hip Ratio: <strong>{result.whr}</strong>
                </p>
                <p>
                  Waist–Height Ratio: <strong>{result.whtr}</strong>
                </p>
              </div>
              <div>
                {result.bmi && (
                  <p>
                    BMI: <strong>{result.bmi}</strong>
                  </p>
                )}
                {!result.bmi && (
                  <p className='text-xs text-gray-500'>
                    BMI not shown (weight not entered).
                  </p>
                )}
              </div>
            </div>

            <hr className='my-3' />

            {/* Central fat risk */}
            <div className='mb-3'>
              <p className='text-sm font-semibold text-gray-800'>
                Central / Abdominal Fat Risk: {result.centralRisk.zone}
              </p>
              <p className='text-xs text-gray-600 mt-1'>
                {result.centralRisk.text}
              </p>
            </div>

            {/* Shape type */}
            <div className='mb-3'>
              <p className='text-sm font-semibold text-gray-800'>
                Body shape pattern: {result.shapeType.label}
              </p>
              <p className='text-xs text-gray-600 mt-1'>
                {result.shapeType.description}
              </p>
            </div>

            {/* BMI risk */}
            {result.bmiRisk && (
              <div className='mb-2'>
                <p className='text-sm font-semibold text-gray-800'>
                  Overall BMI category: {result.bmiRisk.label}
                </p>
                <p className='text-xs text-gray-600 mt-1'>
                  {result.bmiRisk.note}
                </p>
              </div>
            )}

            <p className='text-[11px] text-gray-400 mt-3'>
              This “risk map” combines simple ratios (waist, hip, height, BMI)
              to give a rough picture of body fat distribution. It cannot
              diagnose any condition. For personal medical advice, always speak
              with a qualified healthcare professional.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
