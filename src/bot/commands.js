export const HELP_TEXT = `សួស្តី! ខ្ញុំជា Resume Bot 🤖
ខ្ញុំអាចជួយអ្នកបង្កើត CV/Resume និង Cover Letter ជាភាសាខ្មែរ ឬ English។

Commands:
/start - ចាប់ផ្តើម
/help - មើលជំនួយ
/create - ចាប់ផ្តើមបង្កើត CV
/summary - សរសេរ Professional Summary
/experience - ជួយសរសេរ Work Experience
/skills - រៀបចំ Skills
/coverletter - សរសេរ Cover Letter
/cancel - បញ្ឈប់ការសន្ទនាបច្ចុប្បន្ន

អ្នកអាចផ្ញើព័ត៌មាន ឬសំណួររបស់អ្នកជាធម្មតាបាន។`;

export function commandReply(command) {
  switch (command) {
    case '/start': return 'សួស្តី! 👋 ខ្ញុំជា Resume Bot។ ខ្ញុំអាចជួយបង្កើត CV/Resume របស់អ្នក។ វាយ /help ដើម្បីមើលមុខងារ។';
    case '/help': return HELP_TEXT;
    case '/create': return 'តោះបង្កើត CV! សូមផ្ញើឈ្មោះដែលអ្នកចង់បង្ហាញលើ CV, តួនាទីការងារដែលអ្នកចង់ដាក់ពាក្យ និងភាសា (Khmer ឬ English)។';
    case '/summary': return 'សូមប្រាប់ខ្ញុំអំពីជំនាញ បទពិសោធន៍ និងតួនាទីការងារដែលអ្នកចង់ដាក់ពាក្យ។';
    case '/experience': return 'សូមផ្ញើ Job Title, Company, រយៈពេលធ្វើការ និងភារកិច្ច/សមិទ្ធផលពិតៗ។';
    case '/skills': return 'សូមប្រាប់ខ្ញុំអំពីបច្ចេកវិទ្យា ឧបករណ៍ និង Soft Skills ដែលអ្នកចេះ។';
    case '/coverletter': return 'សូមផ្ញើ Job Title, Company និងបទពិសោធន៍ដែលពាក់ព័ន្ធ ដើម្បីរៀបចំ Cover Letter។';
    case '/cancel': return 'បានបញ្ឈប់ការស្នើសុំបច្ចុប្បន្ន។ អ្នកអាចចាប់ផ្តើមម្ដងទៀតដោយវាយ /create។';
    default: return null;
  }
}
