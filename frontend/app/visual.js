export function visual(slide,topic=''){
  if(['dns','sky','search'].includes(slide?.demo))return slide.demo
  const text = [topic,slide?.title,...(slide?.icons||[])].join(' ')
  if(/photosynth|plant|leaf|forest|botany|chlorophyll|पौध/i.test(text))return 'leaf'
  if(/\b(dns|server|database|internet|network|networking|cloud computing)\b/i.test(text))return 'dns'
  if(/\b(sky|weather|sunlight|atmosphere|water cycle|आसमान)\b/i.test(text))return 'sky'
  if(/\b(cpu|binary search|processor|microchip|computer|hardware|circuit)\b/i.test(text))return 'search'
  return null
}
