import React from "react";
import { 
  ShieldCheck, 
  ShoppingCart, 
  Users, 
  Zap, 
  Scale, 
  AlertTriangle, 
  MessageCircle, 
  HelpCircle,
  ExternalLink,
  Ban,
  Gavel,
  CheckCircle2
} from "lucide-react";
import { FadeIn, StaggerContainer } from "@/components/Animations";

export default function RulesPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <FadeIn direction="down">
          <div className="text-center mb-20">
            <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter mb-6">
              Кодекс <span className="text-revenant-cyan">Revenant</span>
            </h1>
            <p className="text-ghost-light/60 text-lg md:text-xl max-w-2xl mx-auto uppercase tracking-widest font-medium">
              Правила игры и пользования магазином
            </p>
            <div className="w-24 h-1 bg-revenant-cyan mx-auto mt-8 shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Project Rules Section */}
          <section className="space-y-8">
            <FadeIn direction="right" delay={0.2}>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-revenant-cyan/20 rounded-lg flex items-center justify-center border border-revenant-cyan/50">
                  <ShieldCheck className="w-6 h-6 text-revenant-cyan" />
                </div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tight">Правила проекта</h2>
              </div>
            </FadeIn>

            <StaggerContainer staggerChildren={0.1} delayChildren={0.3}>
              <div className="space-y-6">
                <FadeIn direction="right" distance={10}>
                  <RuleCard 
                    icon={<Users className="w-5 h-5 text-revenant-cyan" />}
                    title="Ограничение команды"
                    description="На сервере действует жесткий лимит — **MAX 3 (TRIO)**. Любое объединение (тиминг), превышающее лимит в 3 человека, запрещено."
                  />
                </FadeIn>
                <FadeIn direction="right" distance={10}>
                  <RuleCard 
                    icon={<Zap className="w-5 h-5 text-revenant-cyan" />}
                    title="Рейты и Геймплей"
                    description="Сервер работает на рейтах **x2 (Ресурсы/Лут)**. Ускоренная плавка, крафт и переработка для динамичной игры."
                  />
                </FadeIn>
                <FadeIn direction="right" distance={10}>
                  <RuleCard 
                    icon={<Ban className="w-5 h-5 text-red-500" />}
                    title="Читы и Скрипты"
                    description="Использование любого стороннего ПО, макросов или скриптов карается **перманентным баном** по железу без возможности разбана."
                  />
                </FadeIn>
                <FadeIn direction="right" distance={10}>
                  <RuleCard 
                    icon={<AlertTriangle className="w-5 h-5 text-yellow-500" />}
                    title="Багоюз"
                    description="Использование игровых ошибок (багов) для получения преимущества запрещено. Обо всех багах необходимо сообщать администрации."
                  />
                </FadeIn>
                <FadeIn direction="right" distance={10}>
                  <RuleCard 
                    icon={<Scale className="w-5 h-5 text-revenant-cyan" />}
                    title="Адекватность"
                    description="Запрещены прямые оскорбления администрации, разжигание межнациональной розни и пропаганда запрещенных веществ."
                  />
                </FadeIn>
              </div>
            </StaggerContainer>
          </section>

          {/* Store Rules Section */}
          <section className="space-y-8">
            <FadeIn direction="left" delay={0.2}>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center border border-purple-500/50">
                  <ShoppingCart className="w-6 h-6 text-purple-500" />
                </div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tight">Правила магазина</h2>
              </div>
            </FadeIn>

            <StaggerContainer staggerChildren={0.1} delayChildren={0.3}>
              <div className="space-y-6">
                <FadeIn direction="left" distance={10}>
                  <RuleCard 
                    icon={<CheckCircle2 className="w-5 h-5 text-purple-500" />}
                    title="Цифровой товар"
                    description="Все предметы в магазине являются виртуальными. После нажатия кнопки **«ЗАБРАТЬ»** в инвентаре, товар считается полученным."
                  />
                </FadeIn>
                <FadeIn direction="left" distance={10}>
                  <RuleCard 
                    icon={<Gavel className="w-5 h-5 text-purple-500" />}
                    title="Политика возврата"
                    description="Возврат средств за купленные и полученные товары **не предусмотрен**. Внимательно проверяйте корзину перед оплатой."
                  />
                </FadeIn>
                <FadeIn direction="left" distance={10}>
                  <RuleCard 
                    icon={<HelpCircle className="w-5 h-5 text-purple-500" />}
                    title="Техническая поддержка"
                    description="В случае возникновения проблем с оплатой или получением товара, обращайтесь в нашу поддержку через официального бота."
                  />
                </FadeIn>
                <FadeIn direction="left" distance={10}>
                  <RuleCard 
                    icon={<MessageCircle className="w-5 h-5 text-purple-500" />}
                    title="Связь с нами"
                    description="Все официальные новости и анонсы публикуются только в нашем Telegram канале. Остерегайтесь фейков."
                  />
                </FadeIn>
              </div>
            </StaggerContainer>

            {/* Support Links */}
            <FadeIn direction="up" delay={0.8}>
              <div className="mt-12 p-6 bg-surface border border-surfaceBorder rounded-2xl space-y-4">
                <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-revenant-cyan" />
                  Полезные ссылки
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <a href="https://t.me/revenantrustsupport" target="_blank" className="flex flex-col xl:flex-row xl:items-center justify-between p-4 bg-background border border-surfaceBorder rounded-xl hover:border-revenant-cyan/50 transition-all group gap-2 min-w-0 overflow-hidden">
                    <div className="flex items-center gap-3 min-w-0">
                      <MessageCircle className="w-5 h-5 text-revenant-cyan shrink-0" />
                      <span className="text-sm font-bold text-white truncate">Тех. Поддержка</span>
                    </div>
                    <span className="text-[10px] text-ghost font-mono truncate shrink-0">@RevenantRustBot</span>
                  </a>
                  <a href="https://t.me/RevenantRust" target="_blank" className="flex flex-col xl:flex-row xl:items-center justify-between p-4 bg-background border border-surfaceBorder rounded-xl hover:border-purple-500/50 transition-all group gap-2 min-w-0 overflow-hidden">
                    <div className="flex items-center gap-3 min-w-0">
                      <Zap className="w-5 h-5 text-purple-500 shrink-0" />
                      <span className="text-sm font-bold text-white truncate">Новости / Вайпы</span>
                    </div>
                    <span className="text-[10px] text-ghost font-mono truncate shrink-0">@RevenantRust</span>
                  </a>
                </div>
              </div>
            </FadeIn>
          </section>

        </div>

        {/* Footer Note */}
        <FadeIn delay={1}>
          <div className="mt-20 text-center p-12 bg-revenant-cyan/5 border border-revenant-cyan/20 rounded-3xl">
            <p className="text-ghost-light text-sm italic leading-relaxed max-w-3xl mx-auto">
              Заходя на сервер или совершая покупку в магазине, вы автоматически подтверждаете свое согласие с данными правилами. 
              Администрация оставляет за собой право вносить изменения в правила без предварительного уведомления.
            </p>
            <p className="text-revenant-cyan font-black uppercase tracking-[0.5em] mt-6 text-xs">
              PLAY FAIR • HAVE FUN
            </p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

function RuleCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-6 bg-surface border border-surfaceBorder rounded-2xl hover:border-white/10 transition-all group relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-3xl rounded-full -mr-12 -mt-12 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex gap-4 relative z-10">
        <div className="shrink-0 mt-1">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-black text-white uppercase tracking-wide mb-2 group-hover:text-revenant-cyan transition-colors">
            {title}
          </h3>
          <p className="text-ghost-light/70 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: description.replace(/\*\*(.*?)\*\*/g, '<span class="text-white font-bold">$1</span>') }} />
        </div>
      </div>
    </div>
  );
}
