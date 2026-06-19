import { Layout } from "@/components/layout/Layout";
import { 
  Calculator, 
  Grid3X3, 
  Sigma, 
  ArrowRight,
  Info,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function Calculs() {
  return (
    <Layout>
      <div className="container py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Calculator className="h-4 w-4" />
            Documentation
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Calculs SVD Détaillés
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comprenez étape par étape comment fonctionne la décomposition en valeurs singulières
            et comment elle est appliquée à l'analyse de restaurant.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-12">
          {/* Section 1: Introduction */}
          <section className="glass-card p-8 rounded-2xl border">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">1</span>
              Qu'est-ce que la SVD ?
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                La <strong className="text-foreground">Décomposition en Valeurs Singulières</strong> (SVD) est une factorisation 
                matricielle qui décompose toute matrice A de dimension m×n en trois matrices :
              </p>
              <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                <p className="font-mono text-xl mb-4">
                  <span className="text-primary font-bold">A</span>
                  <span className="mx-2">=</span>
                  <span className="text-secondary font-bold">U</span>
                  <span className="mx-2">×</span>
                  <span className="text-accent font-bold">Σ</span>
                  <span className="mx-2">×</span>
                  <span className="text-primary font-bold">V<sup>T</sup></span>
                </p>
                <p className="text-sm text-muted-foreground">
                  où U est m×k, Σ est k×k diagonale, et V<sup>T</sup> est k×n
                </p>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">A</div>
                  <span>Matrice originale des données (ex: clients × jours)</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">U</div>
                  <span>Vecteurs singuliers gauches : représentation des lignes dans l'espace des patterns</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">Σ</div>
                  <span>Matrice diagonale des valeurs singulières σ₁ ≥ σ₂ ≥ ... ≥ σₖ</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">V</div>
                  <span>Vecteurs singuliers droits : représentation des colonnes dans l'espace des patterns</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Section 2: Example */}
          <section className="glass-card p-8 rounded-2xl border">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-sm">2</span>
              Exemple Concret
            </h2>
            <div className="space-y-6">
              <p className="text-muted-foreground">
                Prenons une matrice simple 3×4 représentant les visites de 3 clients sur 4 jours :
              </p>
              
              <div className="bg-background/50 p-6 rounded-xl border border-border/50">
                <div className="flex items-center gap-2 mb-4">
                  <Grid3X3 className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Matrice A (Clients × Jours)</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="mx-auto text-center">
                    <thead>
                      <tr>
                        <th className="p-2"></th>
                        <th className="p-2 text-sm text-muted-foreground">Lun</th>
                        <th className="p-2 text-sm text-muted-foreground">Mar</th>
                        <th className="p-2 text-sm text-muted-foreground">Sam</th>
                        <th className="p-2 text-sm text-muted-foreground">Dim</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2 text-sm text-muted-foreground">Ahmed</td>
                        <td className="p-2 w-12 h-12 bg-primary/20 rounded font-mono">2</td>
                        <td className="p-2 w-12 h-12 bg-primary/20 rounded font-mono">2</td>
                        <td className="p-2 w-12 h-12 bg-primary/5 rounded font-mono">0</td>
                        <td className="p-2 w-12 h-12 bg-primary/5 rounded font-mono">0</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-sm text-muted-foreground">Sara</td>
                        <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                        <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                        <td className="p-2 w-12 h-12 bg-secondary/20 rounded font-mono">2</td>
                        <td className="p-2 w-12 h-12 bg-secondary/30 rounded font-mono">3</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-sm text-muted-foreground">Mohamed</td>
                        <td className="p-2 w-12 h-12 bg-primary/10 rounded font-mono">1</td>
                        <td className="p-2 w-12 h-12 bg-primary/10 rounded font-mono">1</td>
                        <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                        <td className="p-2 w-12 h-12 bg-secondary/5 rounded font-mono">0</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/20">
                  <h4 className="font-semibold text-secondary mb-2">Matrice U</h4>
                  <p className="text-sm text-muted-foreground">Position des clients dans l'espace des patterns</p>
                  <div className="mt-2 font-mono text-xs">
                    Ahmed: [0.71, 0.00]<br/>
                    Sara: [0.00, 1.00]<br/>
                    Mohamed: [0.71, 0.00]
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-accent/5 border border-accent/20">
                  <h4 className="font-semibold text-accent mb-2">Valeurs Σ</h4>
                  <p className="text-sm text-muted-foreground">Importance de chaque pattern</p>
                  <div className="mt-2 font-mono text-xs">
                    σ₁ = 3.61 (semaine)<br/>
                    σ₂ = 3.16 (weekend)
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <h4 className="font-semibold text-primary mb-2">Matrice V<sup>T</sup></h4>
                  <p className="text-sm text-muted-foreground">Position des jours dans l'espace</p>
                  <div className="mt-2 font-mono text-xs">
                    Lun: [0.71, 0.00]<br/>
                    Mar: [0.71, 0.00]<br/>
                    Sam: [0.00, 0.55]<br/>
                    Dim: [0.00, 0.83]
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Variance */}
          <section className="glass-card p-8 rounded-2xl border">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-sm">3</span>
              Calcul de la Variance Expliquée
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Les valeurs singulières σᵢ indiquent combien chaque pattern contribue à expliquer les données.
                La variance expliquée par chaque pattern est calculée comme :
              </p>
              
              <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                <p className="font-mono text-lg mb-4">
                  Variance(k) = σₖ² / Σᵢ σᵢ² × 100%
                </p>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
                <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Règle des 90%</p>
                  <p className="text-sm">
                    On choisit généralement k tel que la variance cumulée atteigne 90%.
                    Cela permet de réduire la dimensionnalité tout en conservant l'essentiel de l'information.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-medium text-foreground">Pour notre exemple :</p>
                <ul className="space-y-1 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    σ₁² / (σ₁² + σ₂²) = 3.61² / (3.61² + 3.16²) = <strong>56.6%</strong>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    (σ₁² + σ₂²) / (σ₁² + σ₂²) = <strong>100%</strong> (avec k=2)
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 4: Reconstruction */}
          <section className="glass-card p-8 rounded-2xl border">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">4</span>
              Reconstruction d'une Valeur
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Pour reconstruire la valeur A[i,j] avec k patterns :
              </p>
              
              <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                <p className="font-mono text-lg mb-4">
                  Â[i,j] = Σₖ Uᵢₖ × σₖ × Vⱼₖ
                </p>
              </div>

              <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/20">
                <p className="font-medium text-foreground mb-2">Exemple : Reconstruction de A[Ahmed, Lundi]</p>
                <p className="text-sm font-mono">
                  Â[Ahmed, Lundi] = U[Ahmed,1] × σ₁ × V[Lundi,1]<br/>
                  = 0.71 × 3.61 × 0.71<br/>
                  = <strong>1.82 ≈ 2</strong> ✓
                </p>
              </div>
            </div>
          </section>

          {/* Section 5: Frobenius Error */}
          <section className="glass-card p-8 rounded-2xl border">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-sm">5</span>
              Erreur de Frobenius
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                L'erreur de Frobenius mesure la qualité de l'approximation avec k termes :
              </p>
              
              <div className="bg-background/50 p-6 rounded-xl border border-border/50 text-center">
                <p className="font-mono text-lg mb-4">
                  ||A - Âₖ||_F = √(Σᵢ₍ₖ₊₁₎ σᵢ²)
                </p>
              </div>

              <p>
                Cette erreur décroît quand k augmente. C'est le théorème d'Eckart-Young qui garantit 
                que la SVD tronquée est la meilleure approximation de rang k au sens de Frobenius.
              </p>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/5 border border-accent/20">
                <Sigma className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Interprétation</p>
                  <p className="text-sm">
                    Plus l'erreur est faible, plus l'approximation est fidèle aux données originales.
                    Le choix de k est un compromis entre simplicité (peu de patterns) et précision.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* CTA */}
          <div className="text-center">
            <p className="text-muted-foreground mb-6">
              Prêt à appliquer ces concepts à vos données ?
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild variant="hero" size="lg">
                <Link to="/option1">
                  Essayer l'Option 1
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to="/option2">
                  Essayer l'Option 2
                </Link>
              </Button>
              <Button asChild variant="accent" size="lg">
                <Link to="/option3">
                  Essayer l'Option 3
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
