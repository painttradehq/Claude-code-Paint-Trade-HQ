#!/usr/bin/env python3
"""Round C19, part 5 (prototype) — the crew app says "project", not "job". Words on screen only; ids, routes and test ids keep their names.
Left alone on purpose: the crew notice (legal text), the quote (the client's own document), and what the owner typed (video titles, event notes). Run once."""
import io
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = io.open(P, encoding='utf-8').read()
def swap(a, b, count=1):
    global s
    assert s.count(a) == count, f'expected {count}, got {s.count(a)}: {a[:90]!r}'
    s = s.replace(a, b)
swap('see your jobs and send your report.', 'see your projects and send your report.')
swap('Get buzzed for new jobs', 'Get buzzed for new projects'); swap('Jobs, start-time changes,', 'Projects, start-time changes,')
swap(">Today's job<", ">Today's project<")
swap('<h1 style="margin-top:2px">Jobs</h1>', '<h1 style="margin-top:2px">Projects</h1>'); swap('<span id="jobBackTxt">Jobs</span>', '<span id="jobBackTxt">Projects</span>'); swap("? 'Calendar' : 'Jobs';", "? 'Calendar' : 'Projects';")
swap('aria-label="Which job?"', 'aria-label="Which project?"'); swap('<h2>Which job?</h2>', '<h2>Which project?</h2>')
swap('Sign in on the Wattle St repaint job when', 'Sign in on the Wattle St repaint project when')
swap("title: 'Jobs',         sub: jobsSub()", "title: 'Projects',     sub: jobsSub()")
swap("innerHTML = 'Job: ", "innerHTML = 'Project: ")
swap("' m from the job. Your hours", "' m from the project. Your hours"); swap("' from the job'", "' from the project'"); swap("' m of the job. Get closer", "' m of the project. Get closer")
swap('Not on a job today', 'Not on a project today'); swap("'Not on a job'", "'Not on a project'")
swap("They go on the job's photo page too.", "They go on the project's photo page too."); swap("They go on the job\\'s photo page too.", "They go on the project\\'s photo page too.")
swap('No jobs assigned to you yet.', 'No projects assigned to you yet.'); swap('Just you on this job', 'Just you on this project'); swap('>Open job<', '>Open project<')
swap('No job on the go right now.', 'No project on the go right now.'); swap('No finished jobs yet.', 'No finished projects yet.')
swap('No files shared for this job.', 'No files shared for this project.'); swap('No reports for this job yet.', 'No reports for this project yet.')
swap('Your location is recorded when you sign in or out of a job, never in between.', 'Your location is recorded when you sign in or out of a project, never in between.')
swap("sub: 'Job · ' + spanTxt", "sub: 'Project · ' + spanTxt")
swap('Your jobs, team events and birthdays are on one calendar. Tap a day to see what is on. Tap a job to open it, or an event to say you are going.', 'Your projects, team events and birthdays are on one calendar. Tap a day to see what is on. Tap a project to open it, or an event to say you are going.')
swap("title: 'Jobs and Training have moved'", "title: 'Two things have moved'"); swap('Jobs is now in Operations,', 'Jobs is now called Projects and is in Operations,'); swap("${dmI('jobs')}Jobs<", "${dmI('jobs')}Projects<")
i = s.index('<div class="sect">Job</div>') if s.count('<div class="sect">Job</div>') == 1 else None
assert i is not None, s.count('>Job<'); swap('<div class="sect">Job</div>', '<div class="sect">Project</div>')
io.open(P, 'w', encoding='utf-8').write(s)
io.open('/home/user/Claude-code-Paint-Trade-HQ/uploads/crew-calendar-TRY-IT.html', 'w', encoding='utf-8').write(s.replace("const q = new URLSearchParams(location.search);", "const q = new URLSearchParams(location.search || '?screen=app&tab=cal');   // preview copy: opens on the Calendar"))
print('ok', len(s))
