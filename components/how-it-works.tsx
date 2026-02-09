import { UserPlus, ListPlus, Handshake, GraduationCap } from "lucide-react"

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create Your Profile",
    description: "Sign up with your college email and build your learner profile with skills you can teach.",
  },
  {
    icon: ListPlus,
    step: "02",
    title: "List Your Skills",
    description: "Add skills you want to teach and specify what you're eager to learn from others.",
  },
  {
    icon: Handshake,
    step: "03",
    title: "Get Matched",
    description: "Our smart algorithm finds students whose skills complement yours perfectly.",
  },
  {
    icon: GraduationCap,
    step: "04",
    title: "Trade & Grow",
    description: "Schedule sessions, exchange knowledge, and build your portfolio through mutual learning.",
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            How <span className="text-primary glow-text">SkillSwap</span> Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Start trading skills in four simple steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((item, index) => (
            <div key={item.step} className="relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-full w-full h-px bg-gradient-to-r from-primary/50 to-transparent z-0" />
              )}

              <div className="relative z-10 text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-secondary border border-border mb-6 group hover:border-primary/50 transition-all duration-300">
                  <item.icon className="h-10 w-10 text-primary" />
                </div>
                <div className="text-xs font-mono text-primary mb-2">{item.step}</div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
