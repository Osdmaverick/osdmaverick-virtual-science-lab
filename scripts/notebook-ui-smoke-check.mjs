import fs from 'node:fs';
import assert from 'node:assert/strict';

const html=fs.readFileSync('student-lab-notebook.html','utf8');
const js=fs.readFileSync('assets/cloud-notebook.js','utf8');
const migration=fs.readFileSync('supabase/migrations/202611180001_lab_notebook_sync.sql','utf8');
const tests=fs.readFileSync('supabase/tests/database/lab_notebook_sync.test.sql','utf8');

for(const id of ['notebook-status','report-form','report-title','report-class','report-question','report-method','report-evidence','report-conclusion','report-list','export-all','import-backup','restore-cloud','teacher-panel','teacher-report-list']) {
  assert.match(html,new RegExp('id="'+id+'"'),'notebook page contains '+id);
}
for(const id of ['report-title','report-class','report-question','report-method','report-evidence','report-conclusion']) {
  assert.match(html,new RegExp('label for="'+id+'"'),'notebook control '+id+' has an explicit label');
}
assert.match(html,/assets\/cloud-notebook\.js/);
assert.match(js,/sync_lab_report/);
assert.match(js,/save_lab_report_assessment/);
assert.match(js,/localStorage/);
assert.match(js,/const validPayload = payload/,'local and imported reports use the database field schema');
assert.match(js,/const validReport = item/,'imported report IDs and payloads are validated');
assert.match(js,/const validAssessment = assessment/,'persisted teacher assessments are validated before rendering');
assert.match(js,/const firstRelation = value => Array\.isArray\(value\) \? value\[0\] : value/,'one-to-one Supabase relations support object and array response shapes');
assert.match(js,/const currentAssessment=firstRelation\(report\.lab_report_assessments\)/,'teacher review reads assessments regardless of relation response shape');
assert.match(js,/reportRevision/,'assessments are tied to the report revision they grade');
assert.match(js,/earlier report version/,'teachers are warned when an assessment is stale');
assert.match(js,/assessment:validAssessment\(item\.assessment\)/,'local storage reads rebuild reports with sanitised assessment data');
assert.match(js,/invalid report\(s\) were skipped/,'invalid backup entries are reported to the student');
assert.match(js,/createObjectURL/);
assert.match(js,/conflict detected/i);
assert.match(js,/A newer cloud version of/,'cloud restore asks before replacing local work');
assert.match(js,/Choose Cancel to keep your local work/,'cloud restore offers a keep-local choice');
assert.match(js,/local\.assessment=local\.revision===cloud\.revision\?currentAssessment:null/,'restored teacher feedback is shown only when it matches the local report revision');
assert.match(js,/textContent/);
assert.doesNotMatch(js,/\.innerHTML\s*=/,'user data is not inserted with innerHTML');
assert.match(migration,/enable row level security/);
assert.match(migration,/security definer/);
assert.match(migration,/p_expected_revision/);
assert.match(migration,/pg_column_size\(p_payload\) > 100000/);
assert.match(migration,/is_class_student/);
assert.match(migration,/is_class_teacher/);
assert.match(migration,/revoke all on function public\.sync_lab_report/);
assert.match(tests,/select plan\(24\)/);
assert.doesNotMatch(migration,/sb_secret_|service_role/i);
console.log('Notebook UI and migration smoke checks passed.');
