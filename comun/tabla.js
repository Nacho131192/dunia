/* La tabla de la portada: cuatro ejercicios, cinco maneras de hacerlos. Los textos se pueden cambiar desde el panel. */
window.WR_TABLA = (() => {
  const FILAS = [['s', 'Sentadilla'], ['p', 'Peso muerto'], ['r', 'Remo'], ['e', 'Empuje']];
  const COL = [
    { g: 'Embarazo', t: 'Antes del parto', que: 'Fuerza, espalda y respiración. El plan cambia a medida que crece la barriga.', pido: 'El visto bueno de tu matrona o de tu ginecóloga.', como: 'Videollamadas y plan en casa.',
      s: ['sentadilla-embarazo', 'Con una silla delante para apoyarte.'], p: ['pesomuerto-embarazo', 'Con la pesa sobre un cajón, para no bajar tanto.'], r: ['remo-embarazo', 'Sentada en la pelota, con una banda suave.'], e: ['empuje-embarazo', 'En la pared, con los pies separados.'] },
    { g: 'Embarazo', t: 'Después del parto', que: 'Abdomen, suelo pélvico y fuerza para volver a coger peso.', pido: 'El visto bueno de tu matrona. Si notas sensación de peso en la vagina o se te escapa la orina, antes te ve una fisioterapeuta.', como: 'Ratos cortos en casa y videollamadas de revisión.',
      s: ['sentadilla-posparto', 'De la silla, soltando el aire al subir.'], p: ['pesomuerto-posparto', 'Sin peso. Es el gesto de coger al bebé.'], r: ['remo-posparto', 'Sentada, con el bebé al lado.'], e: ['empuje-posparto', 'De rodillas y con poco recorrido.'] },
    { g: 'Funcional y personal', t: 'Empiezo de cero', que: 'Los movimientos básicos bien hechos, antes de meter peso.', pido: 'Un cuestionario corto. Si sale algo, te pediré que lo consultes antes con tu médico.', como: 'Videollamada para aprender la técnica y plan en casa.',
      s: ['sentadilla-silla', 'Te sientas y te levantas, sin prisa.'], p: ['pesomuerto-inicio', 'Sin peso, llevando la cadera atrás.'], r: ['remo-pie', 'De pie, con una banda.'], e: ['empuje-pie', 'En la pared.'] },
    { g: 'Funcional y personal', t: 'Ya entreno', que: 'Fuerza y resistencia con pesas rusas, bandas y tu propio peso. Como en el box, pero en casa.', pido: 'Que me cuentes qué levantas ahora y si arrastras alguna lesión.', como: 'Plan por semanas y revisión de técnica por videollamada.',
      s: ['sentadilla-pesa', 'Con la pesa rusa al pecho.'], p: ['pesomuerto-pesa', 'Con la pesa rusa, desde el suelo.'], r: ['remo-pesa', 'Una mano apoyada y la pesa en la otra.'], e: ['empuje-plancha', 'En el suelo, flexiones completas.'] },
    { g: 'Funcional y personal', t: 'Desde una silla', que: 'Toda la sesión se hace en una silla, sea la de la cocina o la de ruedas.', pido: 'Que me digas qué movimientos haces bien y cuáles te cuestan.', como: 'Plan en casa o sesiones en directo.',
      s: ['sentadilla-sentado', 'Estiras una pierna y luego la otra.'], p: ['pesomuerto-sentado', 'Te inclinas y recoges la pesa.'], r: ['remo-silla', 'La misma banda, sin levantarte.'], e: ['empuje-silla', 'Con la banda por detrás del respaldo.'] },
  ];
  return { FILAS, COL };
})();
