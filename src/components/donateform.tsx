import React, { useState } from 'react';
import { theme } from '../theme/styles';
import { submitToWeb3Forms } from '../forms/formservice';
import { FaUser, FaEnvelope, FaIdCard, FaIndianRupeeSign, FaSpinner } from 'react-icons/fa6';
import { FaCheckCircle } from 'react-icons/fa';
import { CountryCodeSelect } from './country-code-select';

export const DonateForm: React.FC = () => {
  const [amount, setAmount] = useState('5000');
  const [activePreset, setActivePreset] = useState<string | null>('5000');
  const [donorData, setDonorData] = useState({
    fullName: '',
    countryCode: '+91',
    mobile: '',
    email: '',
    panNumber: ''
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const presetAmounts = ['500', '1000', '2500', '5000'];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateDonor = (data = donorData) => {
    const e: Record<string, string> = {};
    if (!data.fullName.trim()) e.fullName = 'This field is required.';
    if (!data.mobile) e.mobile = 'This field is required.';
    else if (data.mobile.replace(/\s/g, '').length !== 10 || !/^[6-9]/.test(data.mobile.replace(/\s/g, ''))) e.mobile = 'Please enter a valid phone number.';
    if (!data.email.trim()) e.email = 'This field is required.';
    else if (!emailRegex.test(data.email)) e.email = 'Please enter a valid email.';
    if (data.panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(data.panNumber)) e.panNumber = 'Please enter a valid PAN.';
    return e;
  };

  const handleDonorBlur = (name: string) => {
    const e = validateDonor();
    if (e[name]) setErrors(prev => ({ ...prev, [name]: e[name] }));
    else setErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
  };

  const handleDonorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'fullName' && /[^a-zA-Z ]/.test(value)) return;
    if (name === 'mobile') {
      const digits = value.replace(/\D/g, '').slice(0, 10);
      const formatted = digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
      setDonorData({ ...donorData, mobile: formatted });
      if (errors.mobile) setErrors(prev => { const n = { ...prev }; delete n.mobile; return n; });
      return;
    }
    if (name === 'panNumber') {
      const pan = value.toUpperCase().slice(0, 10);
      setDonorData({ ...donorData, panNumber: pan });
      if (errors.panNumber) setErrors(prev => { const n = { ...prev }; delete n.panNumber; return n; });
      return;
    }
    setDonorData({ ...donorData, [name]: value });
    if (errors[name]) setErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
  };

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateDonor();
    if (!amount || parseFloat(amount) <= 0) errs.amount = 'Please specify a valid donation amount.';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setStatus('submitting');
    setErrorMessage('');

    // Bundling both selection inputs and text details cleanly for reporting dashboards
    const { countryCode, mobile, ...rest } = donorData;
    const payload = {
      donation_amount: `₹${amount}`,
      preset_selected: activePreset?.toUpperCase(),
      ...rest,
      mobile: `${countryCode} ${mobile.replace(/\s/g, '')}`,
    };

    const response = await submitToWeb3Forms('DONATE', payload);

    if (response.success) {
      setStatus('success');
      setAmount('5000');
      setActivePreset('5000');
      setDonorData({ fullName: '', countryCode: '+91', mobile: '', email: '', panNumber: '' });
    } else {
      setStatus('error');
      setErrorMessage(response.message || 'Failed to submit form data.');
    }
  };

  const fieldGroupStyle: React.CSSProperties = {
    marginBottom: '12px',
    textAlign: 'left'
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: '700',
    color: theme.colors.secondary,
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const inputContainerStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    border: '1.5px solid #e9ecef',
    transition: 'all 0.2s ease',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '14px 16px 14px 40px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '0.92rem',
    color: '#333',
    outline: 'none',
    backgroundColor: 'transparent',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  };

  const amountBtnStyle = (selected: boolean): React.CSSProperties => ({
    flex: '1 1 0',
    padding: '12px 5px',
    borderRadius: '8px',
    border: `1.5px solid ${selected ? theme.colors.primary : '#e9ecef'}`,
    backgroundColor: selected ? theme.colors.primary : '#f5f5f5',
    color: selected ? 'white' : '#555',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontSize: '0.92rem',
    boxShadow: 'none',
  });

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '28px 32px',
      borderRadius: '10px',
      boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
      width: '100%',
      maxWidth: '550px',
      margin: '0 auto',
      boxSizing: 'border-box',
    }}>
      {status === 'success' ? (
        <div style={{ textAlign: 'center', padding: '30px 10px', fontFamily: "'DM Sans', sans-serif" }}>
          <FaCheckCircle style={{ color: '#1abc9c', fontSize: '3.5rem', marginBottom: '20px' }} />
          <h4 style={{ color: theme.colors.secondary, fontSize: '1.4rem', fontWeight: '700', margin: '0 0 10px 0', fontFamily: "'DM Sans', sans-serif" }}>
            Thank You for Your Donation!
          </h4>
          <p style={{ color: '#555', fontSize: '0.92rem', lineHeight: '1.6', margin: '0 0 25px 0', fontFamily: "'DM Sans', sans-serif" }}>
            Your contribution means the world to us. We have received your donation and will be in touch at your email shortly with a receipt and further details.
          </p>
          <button
            type="button"
            onClick={() => setStatus('idle')}
            style={{ backgroundColor: theme.colors.primary, color: 'white', border: 'none', padding: '12px 28px', borderRadius: '50px', fontWeight: 'bold', fontSize: '0.85rem', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
          >
            Donate Again
          </button>
        </div>
      ) : (
        <form onSubmit={handleDonateSubmit} noValidate>
          {/* SECTION 1: AMOUNT */}
          <div style={fieldGroupStyle}>
            <label style={labelStyle}>Select Donation Amount</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              {presetAmounts.map((amt) => (
                <button 
                  type="button"
                  key={amt} 
                  disabled={status === 'submitting'}
                  style={amountBtnStyle(activePreset === amt)}
                  onClick={() => { setAmount(amt); setActivePreset(amt); }}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
            <button 
              type="button"
              disabled={status === 'submitting'}
              style={{
                width: '100%', padding: '8px', borderRadius: '8px',
                border: `2px dashed ${activePreset === 'custom' ? theme.colors.primary : '#ccc'}`,
                backgroundColor: activePreset === 'custom' ? `${theme.colors.primary}08` : 'transparent',
                color: activePreset === 'custom' ? theme.colors.primary : '#777',
                fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer', marginBottom: '8px'
              }}
              onClick={() => { setActivePreset('custom'); setAmount(''); }}
            >
              {activePreset === 'custom' ? 'Custom Amount Selected' : '+ Enter Custom Amount'}
            </button>

            <div style={{ ...inputContainerStyle, border: `1px solid ${activePreset === 'custom' ? theme.colors.primary : '#e9ecef'}` }}>
              <FaIndianRupeeSign style={{ position: 'absolute', left: '18px', color: theme.colors.primary }} />
              <input
                type="number"
                required
                disabled={status === 'submitting'}
                value={amount}
                placeholder="0.00"
                className="donate-amount-input"
                style={{ ...inputStyle, fontWeight: '800', fontSize: '1.3rem', color: theme.colors.primary, MozAppearance: 'textfield' } as React.CSSProperties}
                onChange={(e) => { setAmount(e.target.value); setActivePreset('custom'); }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', position: 'absolute', right: '10px', gap: '2px' }}>
                {[1, -1].map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    disabled={status === 'submitting'}
                    onClick={() => {
                      const cur = parseFloat(amount) || 0;
                      const step = cur >= 10000 ? 1000 : 100;
                      const next = Math.max(0, cur + dir * step);
                      setAmount(String(next));
                      setActivePreset('custom');
                    }}
                    style={{
                      width: '22px', height: '18px', border: '1px solid #e0d8d0',
                      borderRadius: '4px', background: '#f5f2ee',
                      color: theme.colors.primary, cursor: 'pointer',
                      fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      padding: 0, lineHeight: 1,
                    }}
                  >{dir === 1 ? '▲' : '▼'}</button>
                ))}
              </div>
            </div>
            <style>{`.donate-amount-input::-webkit-inner-spin-button,.donate-amount-input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}`}</style>
          </div>

          {/* SECTION 2: DONOR DETAILS */}
          <div style={{ ...fieldGroupStyle, padding: '16px', backgroundColor: '#fafafa', borderRadius: '8px', border: '1.5px solid #e9ecef' }}>
            <label style={labelStyle}>Donor Information</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label htmlFor="donate-fullName" style={labelStyle}>Full Name *</label>
                <div style={{ ...inputContainerStyle, border: `1px solid ${errors.fullName ? '#A62639' : '#e9ecef'}` }}>
                  <FaUser style={{ position: 'absolute', left: '18px', color: '#adb5bd', fontSize: '0.9rem' }} />
                  <input id="donate-fullName" type="text" name="fullName" placeholder="Full Name" autoComplete="name" disabled={status === 'submitting'} value={donorData.fullName} onChange={handleDonorChange} onBlur={() => handleDonorBlur('fullName')} style={{ ...inputStyle, paddingLeft: '40px' }} />
                </div>
                {errors.fullName && <p style={{ color: '#A62639', fontSize: '0.72rem', fontFamily: "'DM Sans', sans-serif", margin: '3px 0 4px', paddingLeft: 2 }}>{errors.fullName}</p>}
              </div>
              <div>
                <label htmlFor="donate-mobile" style={labelStyle}>Mobile Number *</label>
                <div style={{ ...inputContainerStyle, overflow: 'visible', border: `1px solid ${errors.mobile ? '#A62639' : '#e9ecef'}`, display: 'flex', alignItems: 'stretch' }}>
                  <CountryCodeSelect
                    value={donorData.countryCode}
                    onChange={(dial) => setDonorData(prev => ({ ...prev, countryCode: dial }))}
                    disabled={status === 'submitting'}
                    hasError={!!errors.mobile}
                  />
                  <input id="donate-mobile" type="tel" name="mobile" placeholder="Mobile Number" autoComplete="tel" inputMode="numeric" disabled={status === 'submitting'} value={donorData.mobile} onChange={handleDonorChange} onBlur={() => handleDonorBlur('mobile')} maxLength={11} style={{ ...inputStyle, paddingLeft: '10px', flex: 1 }} />
                </div>
                {errors.mobile && <p style={{ color: '#A62639', fontSize: '0.72rem', fontFamily: "'DM Sans', sans-serif", margin: '3px 0 4px', paddingLeft: 2 }}>{errors.mobile}</p>}
              </div>
            </div>
            <div style={{ marginTop: '10px' }}>
              <label htmlFor="donate-email" style={labelStyle}>Email Address *</label>
              <div style={{ ...inputContainerStyle, border: `1px solid ${errors.email ? '#A62639' : '#e9ecef'}` }}>
                <FaEnvelope style={{ position: 'absolute', left: '18px', color: '#adb5bd', fontSize: '0.9rem' }} />
                <input id="donate-email" type="email" name="email" placeholder="Email Address" autoComplete="email" disabled={status === 'submitting'} value={donorData.email} onChange={handleDonorChange} onBlur={() => handleDonorBlur('email')} style={{ ...inputStyle, paddingLeft: '40px' }} />
              </div>
              {errors.email && <p style={{ color: '#A62639', fontSize: '0.72rem', fontFamily: "'DM Sans', sans-serif", margin: '3px 0 0', paddingLeft: 2 }}>{errors.email}</p>}
            </div>
          </div>

          {/* SECTION 3: TAX BENEFITS */}
          <div style={fieldGroupStyle}>
            <label htmlFor="donate-pan" style={labelStyle}>Tax Benefit — PAN Card (Section 80G)</label>
            <div style={{ ...inputContainerStyle, border: `1px solid ${errors.panNumber ? '#A62639' : '#e9ecef'}` }}>
              <FaIdCard style={{ position: 'absolute', left: '18px', color: '#adb5bd', fontSize: '0.9rem' }} />
              <input id="donate-pan" type="text" name="panNumber" placeholder="PAN Card Number (optional)" disabled={status === 'submitting'} value={donorData.panNumber} onChange={handleDonorChange} onBlur={() => handleDonorBlur('panNumber')} style={{ ...inputStyle, paddingLeft: '40px' }} />
            </div>
            {errors.panNumber && <p style={{ color: '#A62639', fontSize: '0.72rem', fontFamily: "'DM Sans', sans-serif", margin: '3px 0 0', paddingLeft: 2 }}>{errors.panNumber}</p>}
            <p style={{ fontSize: '0.72rem', color: '#888', marginTop: '6px', lineHeight: '1.4' }}>
              * PAN is mandatory for donations to claim tax exemption features under registered acts.
            </p>
          </div>

          <button 
            type="submit"
            disabled={status === 'submitting'}
            style={{
              width: '100%', padding: '14px', backgroundColor: theme.colors.primary, color: 'white',
              border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '1rem',
              cursor: 'pointer', marginTop: '6px',
              display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px',
              transition: 'background-color 0.2s',
            }}
            onMouseOver={e => { if (status !== 'submitting') e.currentTarget.style.backgroundColor = '#8B1E2F'; }}
            onMouseOut={e => { if (status !== 'submitting') e.currentTarget.style.backgroundColor = theme.colors.primary; }}
          >
            {status === 'submitting' ? (
              <FaSpinner className="donate-spin" />
            ) : `Donate ${amount ? `₹${amount}` : ''} Now`}
          </button>

          {status === 'error' && (
            <p style={{ color: '#A62639', fontSize: '0.85rem', marginTop: '15px', fontWeight: '500', textAlign: 'center' }}>
              {errorMessage}
            </p>
          )}
        </form>
      )}

      <style>{`
        .donate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};