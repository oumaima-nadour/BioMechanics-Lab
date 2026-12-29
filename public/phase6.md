# De l’intensité au module élastique

La calibration utilise un objet de référence, le fantôme, pour convertir une intensité du scanner en densité équivalente. La transformation en module reste une hypothèse mécanique.

$$
\begin{aligned}
\rho &= (-4{,}85994+0{,}811847H)/1000 \\
\rho_b &= \min(0{,}8,\max(0{,}05,\rho))\\
a &= \max(0,0{,}079+0{,}8772\rho_b)\\
E &= \max(1,14664\,a^{1{,}49})
\end{aligned}
$$

$H$ est l’intensité en HU. $\rho$ et sa version bornée $\rho_b$ sont exprimées en g HA/cm³. $a$ représente la valeur numérique de densité de cendres en g/cm³ dans la relation empirique. Le module de Young $E$ est obtenu en MPa. Les coefficients sont arrondis pour la lecture.

Pour 500 HU, la densité vaut environ 0,401 g HA/cm³ et reste dans la plage du fantôme. Pour 1 300 HU, elle dépasse 0,8 g HA/cm³. La version bornée s’arrête alors à 0,8. L’extrapolation remplace $\rho_b$ par $\rho$ et sort du domaine étalonné.

![Courbe de calibration](../figures/phase6/calibration.png)

Sur HFValid, 42,3 % du volume mécanique sort de cette plage. Une seule résolution a été étudiée. Ces valeurs ne sont pas transférées au fémur d’Athènes.
