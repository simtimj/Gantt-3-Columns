// Index.html split (2026-11-21, speed item G): the page is a shell that pulls in Index_*.html parts with
// <?!= HtmlService.createHtmlOutputFromFile('Index_X').getContent() ?>. Tools read the whole page through this,
// so they see exactly what Apps Script serves. WeekdayIcons / Drafts are left for each tool to swap in.
import fs from 'fs';

export const INDEX_PARTS = ['Index_Css', 'Index_CssRef', 'Index_CssMisc', 'Index_CssDark', 'Index_LateCss', 'Index_LateCssCal', 'Index_LateCssGcal', 'Index_LateCssLayout', 'Index_LateCssBatch', 'Index_Main', 'Index_Editors', 'Index_Sync', 'Index_Reference', 'Index_Search', 'Index_NextSteps', 'Index_CalEvents', 'Index_RefOptions', 'Index_Cards', 'Index_CardsDrag', 'Index_CardsPanes', 'Index_CardsKim', 'Index_Extras', 'Index_ExtrasBlocks', 'Index_ExtrasTimer', 'Index_ExtrasMisc', 'Index_Calendar', 'Index_CalCard', 'Index_CalPlan', 'Index_CalBacklog', 'Index_CalView', 'Index_CalTaskLog', 'Index_CalFull', 'Index_Layout'];

export function readIndexHtml() {
  return fs.readFileSync('Index.html', 'utf8').replace(
    /<\?!= HtmlService\.createHtmlOutputFromFile\('(Index_\w+)'\)\.getContent\(\) \?>/g,
    (_, n) => fs.readFileSync(n + '.html', 'utf8'));
}
