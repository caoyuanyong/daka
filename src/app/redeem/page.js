"use client";

import { useApp } from "@/hooks/useAppContext";
import { ChevronLeft, Ticket, CheckCircle2, Crown, Zap, BarChart, Settings, Smartphone, Layout } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";

export default function RedeemPage() {
  const { user, activateVip } = useApp();
  const [code, setCode] = useState('');
  const [status, setStatus] = useState(null);

  const handleRedeem = (e) => {
    e.preventDefault();
    const result = activateVip(code);
    setStatus(result);
    if (result.success) setCode('');
  };

  const benefits = [
    { icon: Zap, title: '全功能解锁', desc: '畅享全站所有高级功能，无限制使用' },
    { icon: BarChart, title: '高级学习计划', desc: '支持艾宾浩斯记忆曲线等多种复习模式' },
    { icon: Layout, title: '无限任务数量', desc: '解除试用期对任务创建数量的限制' },
    { icon: Settings, title: '任务打印导出', desc: '支持按日/周导出精美任务卡片' },
    { icon: Smartphone, title: '宠物全量交互', desc: '解锁所有宠物皮肤、背景与高级互动' },
    { icon: Crown, title: '专属尊享标识', desc: '全站展示 VIP 勋章，体现卓越身份' },
  ];

  return (
    <div className="redeem-container animate-fade-in">
      <header className="page-header sticky-header">
        <div className="header-inner">
          <Link href="/" className="back-btn"><ChevronLeft size={24} /></Link>
          <h1>会员兑换中心</h1>
          <div className="placeholder"></div>
        </div>
      </header>

      <main className="redeem-content">
        {/* Current Status Card */}
        <section className="status-card card gold-gradient">
          <div className="status-main">
            <div className="status-info">
              <span className="label">当前会员状态</span>
              <h2 className={user.vipExpiry > 0 ? 'active' : ''}>
                {user.vipExpiry > 0 ? '会员生效中' : '试用用户'}
              </h2>
              {user.vipExpiry > 0 && <p className="expiry">剩余有效期：{user.vipExpiry} 天</p>}
            </div>
            <div className="status-icon">
              <Crown size={48} color="white" fill={user.vipExpiry > 0 ? "white" : "transparent"} />
            </div>
          </div>
        </section>

        {/* Redeem Form */}
        <section className="redeem-form-section card">
          <div className="section-title">
            <Ticket size={20} color="var(--primary)" />
            <h3>激活码兑换</h3>
          </div>
          <form onSubmit={handleRedeem} className="redeem-form">
            <input 
              placeholder="请输入12位激活码" 
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              maxLength={12}
            />
            <button type="submit" className="submit-btn" disabled={code.length < 12}>立即兑换</button>
          </form>
          {status && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`status-msg ${status.success ? 'success' : 'error'}`}
            >
              {status.success ? <CheckCircle2 size={16} /> : null}
              {status.message}
            </motion.div>
          )}
        </section>

        {/* Benefits Section */}
        <section className="benefits-section">
          <h3>会员专享权益</h3>
          <div className="benefits-grid">
            {benefits.map((b, i) => (
              <div key={i} className="benefit-item card">
                <div className="benefit-icon">
                  <b.icon size={24} color="#F59E0B" />
                </div>
                <div className="benefit-text">
                  <h4>{b.title}</h4>
                  <p>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How to Get */}
        <section className="guide-section card">
          <h3>如何获取激活码？</h3>
          <div className="guide-steps">
            <div className="step">
              <span className="num">1</span>
              <p>关注小红书 <strong>“Aaron成长记”</strong> 在橱窗选购</p>
            </div>
            <div className="step">
              <span className="num">2</span>
              <p>联系微信客服 <strong>Aaron_Helper</strong> 咨询购买</p>
            </div>
          </div>
        </section>
      </main>

      <style>{`
        .redeem-container { min-height: 100vh; background: var(--bg-main); padding-bottom: 3rem; }
        .sticky-header { background: white; box-shadow: var(--shadow-sm); position: sticky; top: 0; z-index: 100; }
        .header-inner { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; padding: 1rem; }
        .back-btn { color: var(--text-main); }
        .placeholder { width: 24px; }

        .redeem-content { padding: 1rem; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem; }
        
        .gold-gradient { 
          background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%); 
          color: white; border: none;
        }
        .status-card { padding: 2rem; position: relative; overflow: hidden; }
        .status-main { display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 2; }
        .status-info .label { font-size: 0.8rem; opacity: 0.9; margin-bottom: 0.5rem; display: block; }
        .status-info h2 { font-size: 1.75rem; font-weight: 850; margin-bottom: 0.25rem; opacity: 0.8; }
        .status-info h2.active { opacity: 1; }
        .status-info .expiry { font-size: 0.9rem; font-weight: 600; opacity: 0.9; }
        .status-icon { opacity: 0.3; }

        .redeem-form-section { padding: 1.5rem; }
        .section-title { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1.25rem; }
        .section-title h3 { font-size: 1rem; font-weight: 800; }
        .redeem-form { display: flex; gap: 0.75rem; }
        .redeem-form input { 
          flex: 1; padding: 0.8rem 1.25rem; border: 1px solid var(--border); 
          border-radius: 12px; font-size: 1rem; outline: none; background: #F8FAFC;
        }
        .redeem-form input:focus { border-color: var(--primary); background: white; }
        .submit-btn { 
          padding: 0 1.5rem; background: var(--primary); color: white; border: none; 
          border-radius: 12px; font-weight: 700; cursor: pointer; transition: 0.2s;
        }
        .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .submit-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3); }

        .status-msg { margin-top: 1rem; padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; gap: 0.5rem; }
        .status-msg.success { background: #ECFDF5; color: #10B981; }
        .status-msg.error { background: #FEF2F2; color: #EF4444; }

        .benefits-section h3 { font-size: 1.1rem; font-weight: 850; margin-bottom: 1.25rem; }
        .benefits-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
        .benefit-item { display: flex; gap: 1rem; padding: 1.25rem; align-items: flex-start; }
        .benefit-icon { background: #FFF7ED; padding: 0.75rem; border-radius: 12px; }
        .benefit-text h4 { font-size: 0.95rem; font-weight: 800; margin-bottom: 0.25rem; color: var(--text-main); }
        .benefit-text p { font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; }

        .guide-section { padding: 1.5rem; }
        .guide-section h3 { font-size: 1rem; font-weight: 800; margin-bottom: 1rem; }
        .guide-steps { display: flex; flex-direction: column; gap: 1rem; }
        .step { display: flex; align-items: center; gap: 1rem; }
        .num { background: #F1F5F9; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 800; color: var(--text-muted); }
        .step p { font-size: 0.9rem; color: var(--text-main); }
        .step strong { color: var(--primary); }

        @media (max-width: 640px) {
          .redeem-form { flex-direction: column; }
          .submit-btn { padding: 0.8rem; }
        }
      `}</style>
    </div>
  );
}
