import React from "react";
import { 
  Gavel, 
  ShoppingCart, 
  ShieldAlert, 
  Scale, 
  CreditCard, 
  Lock, 
  RefreshCcw,
  MessageCircle,
  Info
} from "lucide-react";
import { FadeIn, StaggerContainer } from "@/components/Animations";

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <FadeIn direction="down">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-6">
              Пользовательское <span className="text-revenant-cyan">Соглашение</span>
            </h1>
            <p className="text-ghost-light/60 text-lg uppercase tracking-widest font-medium">
              Условия использования и правила взаимодействия
            </p>
            <div className="w-24 h-1 bg-revenant-cyan mx-auto mt-8 shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 gap-8">
          <StaggerContainer staggerChildren={0.1} delayChildren={0.2}>
            {/* Section 1 & 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FadeIn direction="up">
                <TermsSection 
                  icon={<Gavel className="w-6 h-6 text-revenant-cyan" />}
                  title="1. Общие положения"
                  content={[
                    "1.1. Настоящее Пользовательское соглашение (далее — «Соглашение») регулирует порядок использования онлайн-сервиса (далее — «Сервис»), предоставляемого Администрацией.",
                    "1.2. Используя Сервис, включая запуск бота, регистрацию, оплату услуг или получение доступа к материалам, Пользователь подтверждает, что полностью ознакомился с условиями настоящего Соглашения и принимает их в полном объёме.",
                    "1.3. В случае несогласия с условиями Соглашения Пользователь обязан прекратить использование Сервиса."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <TermsSection 
                  icon={<ShoppingCart className="w-6 h-6 text-revenant-cyan" />}
                  title="2. Характер услуг и цифровых товаров"
                  content={[
                    "2.1. Сервис предоставляет цифровые товары и услуги нематериального характера, включая, но не ограничиваясь: информационные материалы, обучающие программы, консультации, цифровые продукты и сервисные услуги.",
                    "2.2. Материалы могут включать информацию из открытых источников, авторские материалы Администрации и/или третьих лиц, аналитические обзоры.",
                    "2.3. Ценность цифровых товаров заключается в систематизации, анализе, форме подачи, сопровождении, поддержке и обновлениях.",
                    "2.4. Сервис не гарантирует уникальность отдельных элементов материалов вне Сервиса."
                  ]}
                />
              </FadeIn>
            </div>

            {/* Section 3 & 4 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              <FadeIn direction="up">
                <TermsSection 
                  icon={<ShieldAlert className="w-6 h-6 text-red-500" />}
                  title="3. Отказ от гарантий"
                  content={[
                    "3.1. Сервис предоставляется на условиях «AS IS» («как есть»).",
                    "3.2. Администрация не гарантирует: соответствие ожиданиям; достижение каких-либо результатов; бесперебойную работу.",
                    "3.3. Администрация не несёт ответственности за прямые или косвенные убытки, последствия применения материалов, действия третьих лиц или технические сбои.",
                    "3.4. Все решения принимаются Пользователем самостоятельно и на его риск."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <TermsSection 
                  icon={<Scale className="w-6 h-6 text-revenant-cyan" />}
                  title="4. Законность использования"
                  content={[
                    "4.1. Сервис не предназначен для поощрения, организации или содействия противоправной деятельности.",
                    "4.2. Пользователь обязуется использовать Сервис исключительно в рамках применимого законодательства и правил третьих сторон.",
                    "4.3. Ответственность за законность использования материалов полностью возлагается на Пользователя."
                  ]}
                />
              </FadeIn>
            </div>

            {/* Section 5 & 6 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              <FadeIn direction="up">
                <TermsSection 
                  icon={<Lock className="w-6 h-6 text-revenant-cyan" />}
                  title="5. Интеллектуальная собственность"
                  content={[
                    "5.1. Все материалы охраняются законодательством об интеллектуальной собственности.",
                    "5.2. Запрещается копировать, распространять, перепродавать или передавать материалы без разрешения.",
                    "5.3. Нарушение прав может повлечь ограничение доступа без компенсации."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <TermsSection 
                  icon={<ShieldAlert className="w-6 h-6 text-yellow-500" />}
                  title="6. Ограничение доступа"
                  content={[
                    "6.1. Администрация вправе ограничить доступ при нарушении Соглашения, злоупотреблениях или требованиях законодательства.",
                    "6.2. Ограничение не освобождает от ранее возникших обязательств.",
                    "6.3. Администрация оставляет за собой право отказывать в обслуживании при высоких рисках."
                  ]}
                />
              </FadeIn>
            </div>

            {/* Section 7 - Payments (Full width) */}
            <FadeIn direction="up" className="mt-8">
              <div className="bg-surface/50 border border-surfaceBorder rounded-2xl p-8 backdrop-blur-sm">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-revenant-cyan/20 rounded-xl flex items-center justify-center border border-revenant-cyan/40">
                    <CreditCard className="w-6 h-6 text-revenant-cyan" />
                  </div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">7. Платежи и возвраты</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3 text-ghost-light/80 text-sm leading-relaxed">
                    <p>7.1. Оплата услуг производится на условиях, указанных в Сервисе до момента оплаты.</p>
                    <p>7.2. В связи с нематериальным характером товаров, возврат денежных средств после предоставления доступа не осуществляется.</p>
                    <p>7.3. Возврат возможен только при технической вине Сервиса или если доступ фактически не был предоставлен.</p>
                  </div>
                  <div className="space-y-3 text-ghost-light/80 text-sm leading-relaxed">
                    <p>7.4. Обращение о возврате должно быть подано в течение 24 часов с момента оплаты.</p>
                    <p>7.5. Решение о возврате принимается Администрацией индивидуально.</p>
                    <p>7.6. Пользователь обязуется не инициировать chargeback без обращения в поддержку.</p>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Section 8, 9, 10 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <FadeIn direction="up">
                <TermsSection 
                  small
                  icon={<Info className="w-5 h-5 text-revenant-cyan" />}
                  title="8. Конфиденциальность"
                  content={["8.1-8.2. Сбор данных минимизирован. Принимаются разумные меры защиты, но абсолютная безопасность не гарантируется."]}
                />
              </FadeIn>
              <FadeIn direction="up">
                <TermsSection 
                  small
                  icon={<RefreshCcw className="w-5 h-5 text-revenant-cyan" />}
                  title="9. Изменение условий"
                  content={["9.1-9.3. Администрация вправе изменять Соглашение. Актуальная версия доступна в Сервисе. Использование означает согласие."]}
                />
              </FadeIn>
              <FadeIn direction="up">
                <TermsSection 
                  small
                  icon={<MessageCircle className="w-5 h-5 text-revenant-cyan" />}
                  title="10. Контакты"
                  content={["10.1. По всем вопросам Пользователь может обратиться в службу поддержки через официальные каналы связи."]}
                />
              </FadeIn>
            </div>
          </StaggerContainer>

          <FadeIn direction="up" delay={0.6} className="mt-8">
            <div className="text-center p-8 border border-revenant-cyan/20 rounded-2xl bg-revenant-cyan/5">
              <p className="text-ghost-light font-medium italic">
                Используя Сервис (в том числе запуская бота и/или вводя команду /start), Пользователь подтверждает, что ознакомлен с настоящим Соглашением и принимает его условия в полном объёме.
              </p>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}

function TermsSection({ icon, title, content, small = false }: { icon: React.ReactNode, title: string, content: string[], small?: boolean }) {
  return (
    <div className={`bg-surface/40 border border-surfaceBorder/60 rounded-xl p-6 h-full hover:border-revenant-cyan/30 transition-colors ${small ? 'p-5' : 'p-6'}`}>
      <div className="flex items-center gap-4 mb-4">
        <div className={`${small ? 'w-8 h-8' : 'w-10 h-10'} bg-revenant-cyan/10 rounded-lg flex items-center justify-center border border-revenant-cyan/20`}>
          {icon}
        </div>
        <h2 className={`${small ? 'text-lg' : 'text-xl'} font-black text-white uppercase tracking-tight`}>{title}</h2>
      </div>
      <div className="space-y-3">
        {content.map((item, index) => (
          <p key={index} className="text-ghost-light/80 text-sm leading-relaxed">
            {item}
          </p>
        ))}
      </div>
    </div>
  );
}
