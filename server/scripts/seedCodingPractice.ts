import { getSupabaseAdmin } from '../src/config/supabase';
import { dsaProblems } from '../src/data/dsaQuestions';

async function seed() {
  console.log(`🌱 Seeding ${dsaProblems.length} DSA practice problems into Supabase...`);
  const supabase = getSupabaseAdmin();

  let successCount = 0;
  let failCount = 0;

  for (const p of dsaProblems) {
    const record = {
      id: p.slug,
      leetcode_id: p.leetcodeId,
      title: p.title,
      slug: p.slug,
      difficulty: p.difficulty,
      category: p.category,
      companies: p.companies,
      description: p.description,
      example_test_cases: p.exampleTestCases,
      special_test_cases: p.specialTestCases,
      constraints: p.constraints,
      hints: p.hints,
      starter_templates: p.starterTemplates,
      test_cases: p.testCases,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('practice_problems')
      .upsert(record, { onConflict: 'id' });

    if (error) {
      console.error(`❌ Failed to seed problem #${p.leetcodeId} (${p.title}):`, error.message);
      failCount++;
    } else {
      successCount++;
    }
  }

  console.log(`\n===========================================`);
  console.log(`🎉 Seeding complete!`);
  console.log(`✅ Success: ${successCount} / ${dsaProblems.length}`);
  if (failCount > 0) {
    console.log(`⚠️ Failures: ${failCount} (Ensure you have executed supabase/complete_coding_practice_setup.sql in your Supabase SQL Editor first)`);
  }
  console.log(`===========================================\n`);
}

seed().catch(err => {
  console.error('Fatal seed error:', err);
  process.exit(1);
});
