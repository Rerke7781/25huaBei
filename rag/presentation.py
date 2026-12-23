def source_note(hit):
    note = hit["source"]
    if hit["collected_at"]:
        note += "，采集于" + hit["collected_at"] + "，非实时"
    if hit["verification_status"] == "needs_review":
        note += "，待核验"
    return note
