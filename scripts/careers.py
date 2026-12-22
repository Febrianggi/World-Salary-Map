"""Interests and majors for the job finder.

interests()  mean O*NET interest profile (R, I, A, S, E, C on a 1-7 scale) for every catalogue job
majors()     catalogue jobs that the NCES/BLS crosswalk links to each field of study

The list of majors is ours: common names in Indonesia and abroad, each mapped to four-digit CIP 2020 codes.
"""
import csv
from collections import defaultdict
from pathlib import Path

RAW = Path(__file__).resolve().parents[1]/'data/raw'

# The catalogue uses a few combined SOC codes. These are the detailed codes beneath them.
SPLIT = {
    '29-1249': ['29-1242', '29-1243'], '29-2010': ['29-2011', '29-2012'], '31-1120': ['31-1121', '31-1122'],
    '25-2052': ['25-2051', '25-2055', '25-2056', '25-2057', '25-2058', '25-2059'], '25-1000': ['25-1'],
    '25-9045': ['25-9042', '25-9043', '25-9049'], '13-2020': ['13-2022', '13-2023'],
    '13-1020': ['13-1021', '13-1022', '13-1023'], '51-2028': ['51-2021', '51-2022', '51-2023'],
    '51-2090': ['51-2092', '51-2099'], '39-7010': ['39-7011', '39-7012'], '21-1018': ['21-1011', '21-1014'],
}

# group, id, Indonesian, English, CIP 2020 codes
MAJORS = [
    ('tech', 'informatika', 'Informatika / Ilmu Komputer', 'Computer Science', '11.01 11.02 11.07 11.08'),
    ('tech', 'sistem-informasi', 'Sistem Informasi', 'Information Systems', '11.04 11.05 52.12'),
    ('tech', 'jaringan', 'Teknik Jaringan dan Keamanan Siber', 'Networking and Cybersecurity', '11.09 11.10'),
    ('tech', 'sains-data', 'Sains Data', 'Data Science', '30.70 30.71'),
    ('sci', 'statistika', 'Statistika', 'Statistics', '27.05 27.06'),
    ('sci', 'matematika', 'Matematika dan Aktuaria', 'Mathematics and Actuarial Science', '27.01 27.03 52.1304'),
    ('sci', 'fisika', 'Fisika dan Astronomi', 'Physics and Astronomy', '40.08 40.02'),
    ('sci', 'kimia', 'Kimia', 'Chemistry', '40.0501 40.0502 40.0503 40.0504 40.0506 40.0507 40.0508'),
    ('sci', 'biologi', 'Biologi', 'Biology', '26.01 26.05 26.13'),
    ('sci', 'geologi', 'Geologi dan Meteorologi', 'Geology and Meteorology', '40.06 40.04'),
    ('sci', 'lingkungan', 'Ilmu Lingkungan', 'Environmental Science', '03.0101 03.0103 03.0104 14.14'),
    ('eng', 'teknik-sipil', 'Teknik Sipil', 'Civil Engineering', '14.08 14.33 15.10'),
    ('eng', 'teknik-mesin', 'Teknik Mesin', 'Mechanical Engineering', '14.19 15.0805'),
    ('eng', 'teknik-elektro', 'Teknik Elektro', 'Electrical Engineering', '14.10 15.03'),
    ('eng', 'teknik-industri', 'Teknik Industri', 'Industrial Engineering', '14.35 14.36 15.15'),
    ('eng', 'teknik-kimia', 'Teknik Kimia dan Material', 'Chemical and Materials Engineering', '14.07 14.18'),
    ('eng', 'pertambangan', 'Teknik Pertambangan dan Perminyakan', 'Mining and Petroleum Engineering', '14.21 14.25'),
    ('eng', 'dirgantara', 'Teknik Dirgantara dan Penerbangan', 'Aerospace Engineering and Aviation', '14.02 47.0607 47.0608 47.0609 49.01'),
    ('eng', 'biomedis', 'Teknik Biomedis', 'Biomedical Engineering', '14.05 15.04'),
    ('eng', 'nuklir', 'Teknik Nuklir', 'Nuclear Engineering', '14.23'),
    ('eng', 'geodesi', 'Teknik Geodesi dan Geomatika', 'Surveying and Geomatics', '14.38 15.1102'),
    ('eng', 'arsitektur', 'Arsitektur', 'Architecture', '04.02 04.06 04.09'),
    ('eng', 'perencanaan-kota', 'Perencanaan Wilayah dan Kota', 'Urban and Regional Planning', '04.03'),
    ('health', 'kedokteran', 'Kedokteran', 'Medicine', '51.12 61.01 61.27'),
    ('health', 'kedokteran-gigi', 'Kedokteran Gigi', 'Dentistry', '51.04 51.06'),
    ('health', 'keperawatan', 'Keperawatan dan Kebidanan', 'Nursing and Midwifery', '51.38 51.39'),
    ('health', 'farmasi', 'Farmasi', 'Pharmacy', '51.0805 51.2001 51.2003 51.2004 51.2007 26.1001'),
    ('health', 'kesmas', 'Kesehatan Masyarakat', 'Public Health', '51.2201 51.2202 51.2206 51.2207 51.2208 51.2211'),
    ('health', 'gizi', 'Gizi', 'Nutrition', '51.31 30.19 19.05'),
    ('health', 'terapi', 'Fisioterapi dan Terapi', 'Physiotherapy and Rehabilitation', '51.23 51.02'),
    ('health', 'lab-medis', 'Analis Kesehatan dan Radiologi', 'Medical Laboratory and Imaging', '51.0907 51.0910 51.0911 51.10'),
    ('health', 'gawat-darurat', 'Gawat Darurat dan Asisten Medis', 'Emergency and Medical Assisting', '51.0801 51.0904 51.0912'),
    ('health', 'rekam-medis', 'Rekam Medis dan Administrasi Kesehatan', 'Health Records and Administration', '51.0701 51.0702 51.0706 51.0707'),
    ('health', 'optometri', 'Optometri', 'Optometry', '51.17'),
    ('health', 'psikologi', 'Psikologi', 'Psychology', '42.01 42.28'),
    ('health', 'kedokteran-hewan', 'Kedokteran Hewan', 'Veterinary Medicine', '01.80 01.83'),
    ('biz', 'akuntansi', 'Akuntansi dan Perpajakan', 'Accounting and Tax', '52.03 52.16'),
    ('biz', 'manajemen', 'Manajemen Bisnis', 'Business Management', '52.0201 52.0204 52.0205 52.0207 52.0211 52.0212'),
    ('biz', 'keuangan', 'Keuangan dan Perbankan', 'Finance and Banking', '52.08 52.17'),
    ('biz', 'pemasaran', 'Pemasaran', 'Marketing', '52.14 52.18'),
    ('biz', 'sdm', 'Manajemen SDM', 'Human Resources', '52.10'),
    ('biz', 'ekonomi', 'Ilmu Ekonomi', 'Economics', '45.06 52.06'),
    ('biz', 'administrasi', 'Administrasi Perkantoran', 'Office Administration', '52.04'),
    ('biz', 'logistik', 'Logistik dan Transportasi', 'Logistics and Transport', '49.02 49.03 52.0203 52.0209'),
    ('biz', 'perhotelan', 'Perhotelan dan Pariwisata', 'Hospitality and Tourism', '52.09'),
    ('soc', 'hukum', 'Hukum', 'Law', '22.01 22.0301 22.0302'),
    ('soc', 'hi', 'Hubungan Internasional dan Ilmu Politik', 'International Relations and Politics', '44.0501 45.09 45.10'),
    ('soc', 'administrasi-publik', 'Administrasi Publik', 'Public Administration', '44.04'),
    ('soc', 'sosiologi', 'Sosiologi dan Antropologi', 'Sociology and Anthropology', '45.11 45.02 45.13'),
    ('soc', 'kesejahteraan-sosial', 'Kesejahteraan Sosial', 'Social Work', '44.07'),
    ('soc', 'komunikasi', 'Ilmu Komunikasi dan Jurnalistik', 'Communication and Journalism', '09.01 09.04 09.07 09.09'),
    ('soc', 'sejarah', 'Sejarah dan Filsafat', 'History and Philosophy', '54.01 38.01'),
    ('soc', 'agama', 'Studi Agama', 'Religious Studies', '38.02 39.02 39.03 39.06'),
    ('soc', 'keamanan', 'Kriminologi dan Kepolisian', 'Criminology and Policing', '43.01 45.04'),
    ('edu', 'pgsd', 'PAUD dan PGSD', 'Early Childhood and Primary Teaching', '13.1202 13.1209 13.1210'),
    ('edu', 'keguruan', 'Pendidikan Guru Mata Pelajaran', 'Secondary Teaching', '13.1203 13.1205 13.13'),
    ('edu', 'plb', 'Pendidikan Luar Biasa', 'Special Education', '13.10'),
    ('edu', 'bk', 'Bimbingan Konseling dan Manajemen Pendidikan', 'Counselling and Education Management', '13.11 13.04 13.03'),
    ('edu', 'olahraga', 'Ilmu Keolahragaan', 'Sports Science', '13.1314 31.05'),
    ('edu', 'perpustakaan', 'Ilmu Perpustakaan', 'Library Science', '25.01'),
    ('art', 'dkv', 'Desain Komunikasi Visual', 'Visual Communication Design', '10.0304 50.0401 50.0402 50.0409 50.0410 50.0411'),
    ('art', 'film', 'Film, Televisi, dan Fotografi', 'Film, Television and Photography', '50.06 10.02'),
    ('art', 'seni', 'Seni Rupa dan Pertunjukan', 'Fine and Performing Arts', '50.07 50.05 50.09'),
    ('art', 'interior', 'Desain Interior', 'Interior Design', '04.05 50.0408'),
    ('art', 'busana', 'Tata Busana', 'Fashion and Textiles', '19.09 50.0407'),
    ('art', 'sastra', 'Sastra dan Bahasa', 'Languages and Literature', '16.01 23.01 23.13 23.14'),
    ('agri', 'pertanian', 'Agroteknologi dan Agribisnis', 'Agriculture and Agribusiness', '01.00 01.0101 01.0102 01.0103 01.03 01.11'),
    ('agri', 'peternakan', 'Peternakan', 'Animal Science', '01.09'),
    ('agri', 'kehutanan', 'Kehutanan', 'Forestry', '03.05 03.06'),
    ('agri', 'perikanan', 'Perikanan dan Kelautan', 'Fisheries and Marine Science', '03.03 30.32'),
    ('agri', 'pangan', 'Teknologi Pangan', 'Food Technology', '01.10'),
    ('voc', 'otomotif', 'SMK Otomotif', 'Vocational: Automotive', '47.06'),
    ('voc', 'listrik', 'SMK Listrik dan Elektronika', 'Vocational: Electrical and Electronics', '46.03 47.01'),
    ('voc', 'bangunan', 'SMK Bangunan', 'Vocational: Construction', '46.00 46.01 46.02 46.04 46.05'),
    ('voc', 'pemesinan', 'SMK Pemesinan dan Pengelasan', 'Vocational: Machining and Welding', '48.05 47.03'),
    ('voc', 'boga', 'SMK Tata Boga', 'Vocational: Culinary Arts', '12.05'),
    ('voc', 'kecantikan', 'SMK Tata Kecantikan', 'Vocational: Beauty', '12.04'),
]


def rows(name):
    with (RAW/name).open(encoding='utf-8') as f:
        yield from csv.DictReader(line for line in f if not line.startswith('#'))


def beneath(soc):
    return tuple(SPLIT.get(soc, [soc]))


def interests(occupations):
    """Average the detailed O*NET codes beneath each catalogue code."""
    profiles = [(r['onet_soc'], [float(r[k]) for k in 'RIASEC']) for r in rows('onet_interests.csv')]
    out = {}
    for o in occupations:
        found = [p for code, p in profiles if code.startswith(beneath(o['soc']))]
        if not found:
            raise ValueError(('no interest profile', o['id'], o['soc']))
        out[o['id']] = [round(sum(x)/len(found), 2) for x in zip(*found)]
    return out


def majors(occupations):
    links = defaultdict(set)
    for r in rows('cip_soc.csv'):
        links[r['cip2020']].add(r['soc2018'])
    out = []
    for group, key, name, en, cips in MAJORS:
        socs = set()
        for c in cips.split():
            found = [v for k, v in links.items() if k.startswith(c)]
            if not found:
                raise ValueError(('code missing from the crosswalk extract', key, c))
            socs.update(*found)
        jobs = [o['id'] for o in occupations if any(s.startswith(beneath(o['soc'])) for s in socs)]
        out.append(dict(id=key, group=group, name=name, en=en, jobs=jobs))
    return out
