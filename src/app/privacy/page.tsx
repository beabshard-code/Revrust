import React from "react";
import { 
  ShieldCheck, 
  Lock, 
  Eye, 
  Database, 
  UserCheck, 
  FileText,
  AlertCircle
} from "lucide-react";
import { FadeIn, StaggerContainer } from "@/components/Animations";

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <FadeIn direction="down">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-6">
              Политика <span className="text-revenant-cyan">Конфиденциальности</span>
            </h1>
            <p className="text-ghost-light/60 text-lg uppercase tracking-widest font-medium">
              Защита ваших данных и прозрачность
            </p>
            <div className="w-24 h-1 bg-revenant-cyan mx-auto mt-8 shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
          </div>
        </FadeIn>

        <div className="space-y-12">
          {/* Summary Section */}
          <FadeIn direction="up" delay={0.1}>
            <div className="bg-surface/50 border border-surfaceBorder rounded-2xl p-8 backdrop-blur-sm">
              <p className="text-ghost-light leading-relaxed text-lg">
                Политика конфиденциальности регулирует сбор, использование и защиту информации пользователей сервиса. 
                Собираются идентификаторы аккаунта, техническая информация и история взаимодействий. 
                Данные используются для обеспечения работы сервиса, связи с пользователем и анализа. 
                Передача информации третьим лицам возможна только в законодательно установленных случаях или с согласия пользователя. 
                Хранение данных осуществляется в течение необходимого срока, их защита — в разумных пределах. 
                Пользователь самостоятельно несёт ответственность за риски, связанные с передачей данных. 
                Администрация вправе вносить изменения в Политику без уведомления — согласие считается принятым при дальнейшем использовании сервиса.
              </p>
            </div>
          </FadeIn>

          {/* Detailed Sections */}
          <StaggerContainer staggerChildren={0.1} delayChildren={0.2}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FadeIn direction="up">
                <InfoSection 
                  icon={<FileText className="w-6 h-6 text-revenant-cyan" />}
                  title="1. Общие положения"
                  content={[
                    "1.1. Настоящая Политика конфиденциальности (далее — «Политика») регулирует порядок обработки и защиты информации, которую Пользователь передаёт при использовании сервиса (далее — «Сервис»).",
                    "1.2. Используя Сервис, Пользователь подтверждает своё согласие с условиями Политики. Если Пользователь не согласен с условиями — он обязан прекратить использование Сервиса."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <InfoSection 
                  icon={<Database className="w-6 h-6 text-revenant-cyan" />}
                  title="2. Сбор информации"
                  content={[
                    "2.1. Сервис может собирать следующие типы данных: идентификаторы аккаунта (логин, ID, никнейм и т.п.); техническую информацию (IP-адрес, данные о браузере, устройстве и операционной системе); историю взаимодействий с Сервисом.",
                    "2.2. Сервис не требует от Пользователя предоставления паспортных данных, документов, фотографий или другой личной информации, кроме минимально необходимой для работы."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <InfoSection 
                  icon={<Eye className="w-6 h-6 text-revenant-cyan" />}
                  title="3. Использование информации"
                  content={[
                    "3.1. Сервис может использовать полученную информацию исключительно для: обеспечения работы функционала; связи с Пользователем (в том числе для уведомлений и поддержки); анализа и улучшения работы Сервиса."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <InfoSection 
                  icon={<UserCheck className="w-6 h-6 text-revenant-cyan" />}
                  title="4. Передача информации"
                  content={[
                    "4.1. Администрация не передаёт полученные данные третьим лицам, за исключением случаев: если это требуется по закону; если это необходимо для исполнения обязательств перед Пользователем (например, при работе с платёжными системами); если Пользователь сам дал на это согласие."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <InfoSection 
                  icon={<Lock className="w-6 h-6 text-revenant-cyan" />}
                  title="5. Хранение и защита"
                  content={[
                    "5.1. Данные хранятся в течение срока, необходимого для достижения целей обработки.",
                    "5.2. Администрация принимает разумные меры для защиты данных, но не гарантирует абсолютную безопасность информации при передаче через интернет."
                  ]}
                />
              </FadeIn>

              <FadeIn direction="up">
                <InfoSection 
                  icon={<AlertCircle className="w-6 h-6 text-red-500" />}
                  title="6. Отказ от ответственности"
                  content={[
                    "6.1. Пользователь понимает и соглашается, что передача информации через интернет всегда сопряжена с рисками.",
                    "6.2. Администрация не несёт ответственности за утрату, кражу или раскрытие данных, если это произошло по вине третьих лиц или самого Пользователя."
                  ]}
                />
              </FadeIn>
            </div>
          </StaggerContainer>

          <FadeIn direction="up" delay={0.5}>
            <div className="bg-surface/30 border border-surfaceBorder/50 rounded-xl p-6">
              <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-revenant-cyan" />
                7. Изменения в Политике
              </h3>
              <p className="text-ghost-light/70 text-sm leading-relaxed">
                7.1. Администрация вправе изменять условия Политики без предварительного уведомления.<br />
                7.2. Продолжение использования Сервиса после внесения изменений означает согласие Пользователя с новой редакцией Политики.
              </p>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}

function InfoSection({ icon, title, content }: { icon: React.ReactNode, title: string, content: string[] }) {
  return (
    <div className="bg-surface/40 border border-surfaceBorder/60 rounded-xl p-6 h-full hover:border-revenant-cyan/30 transition-colors">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-10 h-10 bg-revenant-cyan/10 rounded-lg flex items-center justify-center border border-revenant-cyan/20">
          {icon}
        </div>
        <h2 className="text-xl font-black text-white uppercase tracking-tight">{title}</h2>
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
